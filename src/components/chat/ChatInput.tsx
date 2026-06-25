import { useState, useRef, useEffect, type KeyboardEvent } from "react"
import { useNavigate } from "react-router-dom"
import { useApp, generateId, type Message } from "@/lib/store"
import { streamChatCompletion, parseCanvasToolCall, SYSTEM_PROMPT, type ChatMessage, type ToolCall } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ArrowUp, Square, Wrench } from "lucide-react"

export function ChatInput() {
  const navigate = useNavigate()
  const {
    apiKey,
    model,
    conversations,
    currentConversationId,
    isStreaming,
    createConversation,
    addMessage,
    updateLastAssistantMessage,
    setIsStreaming,
    setVisualizerData,
  } = useApp()
  const [input, setInput] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!isStreaming) {
      textareaRef.current?.focus()
    }
  }, [isStreaming])

  const handleSend = async () => {
    const trimmed = input.trim()
    if (!trimmed || isStreaming || !apiKey) return

    let convId = currentConversationId
    if (!convId || convId === "new") {
      convId = createConversation()
      navigate(`/chat/${convId}`, { replace: true })
    }

    // Add user message
    const userMsg: Message = { id: generateId(), role: "user", content: trimmed }
    addMessage(userMsg)
    setInput("")

    // Build API messages
    const currentConv = conversations.find((c) => c.id === convId)
    const prevMessages = currentConv?.messages || []
    const apiMessages: ChatMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...prevMessages.map((m) => ({ role: m.role as ChatMessage["role"], content: m.content })),
      { role: "user", content: trimmed },
    ]

    // Placeholder for assistant message (filled during streaming)
    const assistantId = generateId()
    addMessage({ id: assistantId, role: "assistant", content: "" })
    setIsStreaming(true)

    const abortController = new AbortController()
    abortRef.current = abortController

    let fullContent = ""

    await streamChatCompletion(
      apiMessages,
      apiKey,
      model,
      {
        onToken: (token) => {
          fullContent += token
          updateLastAssistantMessage(fullContent)
        },
        onToolCall: (toolCall: ToolCall) => {
          if (toolCall.function.name === "canvas") {
            const design = parseCanvasToolCall(toolCall)
            if (design) {
              setVisualizerData({ html: design })
              // Append tool status to the chat bubble
              const base = fullContent || "Let me visualize this for you."
              const status = "\n\n▸ *Built an interactive visualization → see right panel*"
              updateLastAssistantMessage(base + status)
            }
          }
        },
        onDone: () => {
          // Update the assistant message with final content and tool_calls if any
          // (We can't easily update tool_calls on the Message type, so we store content)
          setIsStreaming(false)
          abortRef.current = null
        },
        onError: (error) => {
          updateLastAssistantMessage(`Error: ${error.message}`)
          setIsStreaming(false)
          abortRef.current = null
        },
      },
      abortController.signal,
    )
  }

  const handleStop = () => {
    abortRef.current?.abort()
    setIsStreaming(false)
    abortRef.current = null
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const hasApiKey = !!apiKey

  return (
    <div className="border-t bg-background px-4 py-3">
      <div className="max-w-3xl mx-auto">
        <div className="relative flex items-end gap-2 rounded-xl border bg-muted/50 px-4 py-2 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={hasApiKey ? "Message DeepSeek…" : "Set your DeepSeek API key in Settings to start…"}
            className="min-h-[44px] max-h-[200px] resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 py-2 px-0"
            rows={1}
            disabled={!hasApiKey}
          />
          {isStreaming ? (
            <Button
              variant="default"
              size="icon"
              className="h-8 w-8 rounded-lg shrink-0"
              onClick={handleStop}
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              variant="default"
              size="icon"
              className="h-8 w-8 rounded-lg shrink-0"
              onClick={handleSend}
              disabled={!input.trim() || !hasApiKey}
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
          )}
        </div>
        <p className="text-[10px] text-muted-foreground text-center mt-1.5 flex items-center justify-center gap-1">
          <Wrench className="h-3 w-3" />
          DeepSeek with canvas tool · Responses may contain minimal B&amp;W visualizations
        </p>
      </div>
    </div>
  )
}
