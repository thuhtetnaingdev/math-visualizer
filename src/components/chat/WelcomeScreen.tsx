import { useApp } from "@/lib/store"
import { Sparkles } from "lucide-react"

const suggestions = [
  "Solve x² + 5x + 6 = 0 and visualize the parabola",
  "Plot y = sin(x) * cos(2x) from -2π to 2π",
  "Explain the Pythagorean theorem with a visual proof",
  "Create a bar chart showing [5, 12, 8, 15, 9]",
]

export function WelcomeScreen() {
  const { apiKey } = useApp()

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-4 py-12">
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
        <Sparkles className="h-8 w-8 text-primary" />
      </div>
      <h1 className="text-2xl font-semibold mb-2">How can I help you?</h1>
      <p className="text-muted-foreground text-sm text-center max-w-md mb-8">
        Ask me anything — math, graphs, visualizations, or general questions.
        I'll render math beautifully and draw on the canvas.
      </p>
      {!apiKey && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950 dark:border-amber-800 px-4 py-3 text-sm text-amber-800 dark:text-amber-200 max-w-md">
          ⚙️ Set your DeepSeek API key in Settings (bottom-left gear icon) to get started.
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg w-full mt-4">
        {suggestions.map((s) => (
          <div
            key={s}
            className="rounded-lg border px-4 py-3 text-sm text-muted-foreground hover:bg-muted/50 transition-colors cursor-default"
          >
            &ldquo;{s}&rdquo;
          </div>
        ))}
      </div>
    </div>
  )
}
