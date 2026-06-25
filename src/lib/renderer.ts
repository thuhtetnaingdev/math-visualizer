import katex from "katex"

// Render math + basic markdown to HTML. Safe: all output comes from KaTeX or simple regex.
export function renderMessage(text: string): string {
  // Step 1: protect math blocks ($$...$$) by replacing with placeholders
  const mathBlocks: string[] = []
  let html = text
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, expr) => {
      try {
        const rendered = katex.renderToString(expr.trim(), { displayMode: true, throwOnError: false })
        mathBlocks.push(rendered)
      } catch {
        mathBlocks.push(`<code>${esc(expr)}</code>`)
      }
      return `%%MATHBLOCK${mathBlocks.length - 1}%%`
    })
    // Step 2: protect inline math ($...$)
    .replace(/\$(.*?)\$/g, (_, expr) => {
      try {
        const rendered = katex.renderToString(expr.trim(), { displayMode: false, throwOnError: false })
        mathBlocks.push(rendered)
      } catch {
        mathBlocks.push(`<code>${esc(expr)}</code>`)
      }
      return `%%MATHBLOCK${mathBlocks.length - 1}%%`
    })

  // Step 3: escape any remaining HTML
  html = escHTML(html)

  // Step 4: basic markdown (order matters)
  html = html
    // Bold: **text** or __text__
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>")
    // Italic: *text* or _text_
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/_(.+?)_/g, "<em>$1</em>")
    // Inline code: `code`
    .replace(/`(.+?)`/g, "<code>$1</code>")
    // Links: [text](url)
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    // Newlines to <br>
    .replace(/\n/g, "<br>")

  // Step 5: restore math placeholders
  html = html.replace(/%%MATHBLOCK(\d+)%%/g, (_, i) => mathBlocks[+i] || "")

  return html
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

function escHTML(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}
