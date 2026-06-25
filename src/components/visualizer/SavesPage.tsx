import { useNavigate } from "react-router-dom"
import { useApp } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Image, Trash2, X } from "lucide-react"
import { HTMLRenderer } from "@/components/visualizer/HTMLRenderer"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useState, useEffect } from "react"

export function CanvasPage() {
  const navigate = useNavigate()
  const { savedCanvases, deleteSavedCanvas } = useApp()
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const previewCanvas = savedCanvases.find((c) => c.id === previewId)
  const deleteCanvas = savedCanvases.find((c) => c.id === deleteId)

  useEffect(() => {
    if (!previewId) return
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setPreviewId(null) }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [previewId])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-2 border-b shrink-0">
        <Button variant="ghost" size="icon" onClick={() => navigate("/chat/new")} title="Back to chat">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium">Canvas</span>
        <span className="text-xs text-muted-foreground">{savedCanvases.length} items</span>
      </div>
      <div className="flex-1 overflow-auto p-4">
        {savedCanvases.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3 text-muted-foreground">
            <Image className="h-12 w-12 opacity-20" />
            <p className="text-sm">No saved visualizations yet.</p>
            <p className="text-xs">Save one from the visualizer panel (💾 icon).</p>
            <Button variant="outline" size="sm" onClick={() => navigate("/chat/new")}>
              Back to Chat
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-3xl mx-auto">
            {savedCanvases.map((c) => (
              <div
                key={c.id}
                className="group relative rounded-lg border bg-card hover:shadow-sm transition-shadow cursor-pointer"
              >
                <div
                  onClick={() => { setPreviewId(c.id) }}
                  className="p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Image className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-sm font-medium truncate">{c.label}</span>
                  </div>
                  <div className="aspect-video rounded bg-muted flex items-center justify-center overflow-hidden">
                    <iframe
                      srcDoc={c.html}
                      sandbox="allow-scripts"
                      className="w-full h-full border-0 pointer-events-none"
                      title={c.label}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2">
                    {new Date(c.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setDeleteId(c.id) }}
                  className="absolute top-2 right-2 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-100 dark:hover:bg-red-900/30 text-muted-foreground hover:text-red-600 transition-opacity"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen preview */}
      {previewCanvas && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 bg-black/60 backdrop-blur shrink-0">
            <span className="text-white text-sm font-medium truncate">{previewCanvas.label}</span>
            <Button variant="ghost" size="icon" onClick={() => setPreviewId(null)} className="text-white hover:bg-white/10" title="Close (Esc)">
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-auto">
            <HTMLRenderer html={previewCanvas.html} fullscreen />
          </div>
        </div>
      )}

      <Dialog open={!!deleteCanvas} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete &ldquo;{deleteCanvas?.label}&rdquo;?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteId) deleteSavedCanvas(deleteId)
                setDeleteId(null)
              }}
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
