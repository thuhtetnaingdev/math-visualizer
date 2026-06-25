import { useRef, useEffect } from "react"

interface HTMLRendererProps {
  html: string
  fullscreen?: boolean
}

export function HTMLRenderer({ html, fullscreen }: HTMLRendererProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return

    const S = "script"

    const doc = html.trim().startsWith("<!DOCTYPE") || html.trim().startsWith("<html")
      ? html
      : `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <${S} src="https://cdn.tailwindcss.com"></${S}>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <${S} src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></${S}>
  <${S} src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"></${S}>
  <style>
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:#fff; color:#111; }
  </style>
</head>
<body>${html}</body>
</html>`

    const blob = new Blob([doc], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    iframe.src = url

    return () => URL.revokeObjectURL(url)
  }, [html])

  return (
    <div className={fullscreen ? "w-full h-full flex" : "rounded-lg border bg-white overflow-hidden w-full"}>
      <iframe
        ref={iframeRef}
        sandbox="allow-scripts"
        className="w-full border-0 bg-white"
        style={fullscreen ? { height: "100%" } : { minHeight: 420, height: "65vh" }}
        title="Canvas visualization"
      />
    </div>
  )
}
