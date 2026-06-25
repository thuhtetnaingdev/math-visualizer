export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool"
  content: string
  tool_calls?: ToolCall[]
  tool_call_id?: string
}

export interface ToolCall {
  id: string
  type: "function"
  function: {
    name: string
    arguments: string
  }
}

export interface StreamCallbacks {
  onToken: (token: string) => void
  onToolCall: (toolCall: ToolCall) => void
  onDone: () => void
  onError: (error: Error) => void
}

// Canvas tool definition sent to the LLM
export const CANVAS_TOOL = {
  type: "function" as const,
  function: {
    name: "canvas",
    description:
      "Create an INTERACTIVE visualization. Use ONLY when a visual would significantly help the user understand. Build rich HTML with sliders, play/pause animation, multiple tabs/views, live value readouts, and interactive controls. Visual style: strictly black-and-white — use only #000, #fff, and grays (#333-#999). Clean typography, clear labels. No colors.",
    parameters: {
      type: "object",
      properties: {
        design: {
          type: "string",
          description:
            "A complete interactive HTML document. Include: (1) HTML5 Canvas for drawings — make it responsive (fill container, handle resize + devicePixelRatio), (2) sliders/range inputs for user control, (3) play/pause animation button that animates a parameter back and forth, (4) multiple tabs if appropriate, (5) live readout panel showing computed values that update in real-time, (6) step-by-step explanation panels.\n\nKaTeX: write math as $$...$$ or $...$ in the HTML body, then call renderMathInElement(document.body) at the end. Load via CDN: katex.min.js + auto-render.min.js + katex.min.css.\n\nCanvas: use ctx.scale(devicePixelRatio, devicePixelRatio) for sharp rendering. Draw only black (#000) strokes, white (#fff) fills, gray (#999) grid/axes. No colors.\n\nLayout: use Tailwind CDN classes. Dark sidebar (bg-gray-100) for controls, white main area for canvas. Clean typography, generous padding, readable font sizes (text-sm minimum).",
        },
      },
      required: ["design"],
    },
  },
}

// ponytail: locked system prompt — DeepSeek prefix cache hits everything before the last user message.
// Keep this immutable; every byte change invalidates the entire cached prefix.
export const SYSTEM_PROMPT = `You are a helpful, concise assistant with access to a \`canvas\` tool for building INTERACTIVE HTML visualizations.

When to use canvas: ONLY when a visual significantly clarifies your explanation — math concepts (limits, derivatives, integrals, geometry), graphs, algorithms, data structures, or any topic where seeing is understanding.

What to build: Rich interactive demos with sliders, play/pause animation, multiple tabs (different views), live value readouts, and step-by-step explanations. Make it explorable — the user should be able to drag, click, and watch the math change in real time.

For math: write formulas as $$...$$ in the HTML body and call renderMathInElement(document.body) to render KaTeX. Draw the geometric interpretation on canvas alongside the symbolic math. Show how values change as parameters move.

Visual style: STRICTLY black-and-white. Black (#000) lines on white (#fff) canvas, gray (#999) grid/axes. No colors — not even for highlights. Clean typography.

When NOT to use canvas: simple facts, definitions, or when text alone suffices. Default to text-only.`;

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions"

export async function streamChatCompletion(
  messages: ChatMessage[],
  apiKey: string,
  model: string = "deepseek-v4-pro",
  callbacks: StreamCallbacks,
  signal?: AbortSignal,
) {
  const { onToken, onToolCall, onDone, onError } = callbacks

  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        tools: [CANVAS_TOOL],
        tool_choice: "auto",
        ...(model.includes("reasoner") || model.includes("v4") ? {
          thinking: { type: "enabled" as const },
          reasoning_effort: "high",
        } : {}),
      }),
      signal,
    })

    if (!response.ok) {
      const errorBody = await response.text()
      throw new Error(`API error ${response.status}: ${errorBody}`)
    }

    const reader = response.body?.getReader()
    if (!reader) throw new Error("No reader")

    const decoder = new TextDecoder()
    let buffer = ""

    // Track tool calls being built from streaming deltas
    const toolCalls: Map<number, { id: string; name: string; args: string }> = new Map()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split("\n")
      buffer = lines.pop() || ""

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith("data: ")) continue

        const data = trimmed.slice(6)
        if (data === "[DONE]") {
          onDone()
          return
        }

        try {
          const parsed = JSON.parse(data)
          const delta = parsed.choices?.[0]?.delta

          if (delta?.content) {
            onToken(delta.content)
          }

          if (delta?.tool_calls) {
            for (const tc of delta.tool_calls) {
              const idx = tc.index ?? 0
              const existing = toolCalls.get(idx) || { id: "", name: "", args: "" }

              if (tc.id) existing.id = tc.id
              if (tc.function?.name) existing.name = tc.function.name
              if (tc.function?.arguments) existing.args += tc.function.arguments

              toolCalls.set(idx, existing)
            }
          }

          // Check for finish_reason = "tool_calls" — the tool call is complete
          if (parsed.choices?.[0]?.finish_reason === "tool_calls") {
            for (const [, tc] of toolCalls) {
              if (tc.name === "canvas" && tc.args) {
                onToolCall({
                  id: tc.id,
                  type: "function",
                  function: {
                    name: tc.name,
                    arguments: tc.args,
                  },
                })
              }
            }
          }
        } catch {
          // skip malformed chunks
        }
      }
    }

    onDone()
  } catch (error) {
    if ((error as Error).name === "AbortError") return
    onError(error instanceof Error ? error : new Error(String(error)))
  }
}

// Extract the design from a canvas tool call's arguments JSON
export function parseCanvasToolCall(toolCall: ToolCall): string | null {
  try {
    const args = JSON.parse(toolCall.function.arguments)
    return args.design || null
  } catch {
    return null
  }
}
