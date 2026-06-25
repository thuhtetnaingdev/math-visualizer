import { useState, useCallback, useEffect } from "react"
import { useApp } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { PanelRightClose, PanelRightOpen, Eye, Maximize2, X, Save } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { HTMLRenderer } from "./HTMLRenderer"

function FullscreenOverlay({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { visualizerData } = useApp()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (open) {
      document.addEventListener("keydown", handler)
      document.body.style.overflow = "hidden"
    }
    return () => {
      document.removeEventListener("keydown", handler)
      document.body.style.overflow = ""
    }
  }, [open, onClose])

  if (!open || !visualizerData) return null

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 bg-black/60 backdrop-blur shrink-0">
        <span className="text-white text-sm font-medium">Canvas — Fullscreen</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-white hover:bg-white/10"
          title="Close (Esc)"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>
      <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
        {visualizerData.html && (
          <HTMLRenderer html={visualizerData.html} fullscreen />
        )}
      </div>
    </div>
  )
}

export function VisualizerPanel() {
  const { visualizerData, rightPanelOpen, toggleRightPanel, saveCanvas } = useApp()
  const [fullscreen, setFullscreen] = useState(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const [saveLabel, setSaveLabel] = useState("")

  const openFullscreen = useCallback(() => setFullscreen(true), [])
  const closeFullscreen = useCallback(() => setFullscreen(false), [])

  const handleSave = () => {
    if (saveLabel.trim()) {
      saveCanvas(saveLabel.trim())
      setSaveLabel("")
      setSaveOpen(false)
    }
  }

  if (!rightPanelOpen) {
    return (
      <div className="border-l bg-background flex flex-col items-center py-3 w-10 shrink-0">
        <Button variant="ghost" size="icon" onClick={toggleRightPanel} title="Open visualizer">
          <PanelRightOpen className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <>
      <div className="border-l bg-background w-[420px] shrink-0 flex flex-col h-full">
        <div className="flex items-center justify-between px-3 py-2 border-b">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Eye className="h-4 w-4" />
            Visualizer
          </div>
          <div className="flex items-center gap-1">
            {visualizerData && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSaveOpen(true)}
                  title="Save to gallery"
                >
                  <Save className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={openFullscreen}
                  title="Fullscreen"
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </>
            )}
            <Button variant="ghost" size="icon" onClick={toggleRightPanel} title="Close visualizer">
              <PanelRightClose className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          {visualizerData ? (
            <div className="flex flex-col gap-4">
              {visualizerData.html && <HTMLRenderer html={visualizerData.html} />}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center gap-3 text-muted-foreground">
              <Eye className="h-12 w-12 opacity-20" />
              <div>
                <p className="text-sm font-medium">Nothing to visualize yet</p>
                <p className="text-xs mt-1">
                  Ask for interactive math demos, graphs, or visualizations.
                </p>
              </div>
            </div>
          )}
        </ScrollArea>
      </div>

      <FullscreenOverlay open={fullscreen} onClose={closeFullscreen} />

      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Save Visualization</DialogTitle>
          </DialogHeader>
          <Input
            autoFocus
            value={saveLabel}
            onChange={(e) => setSaveLabel(e.target.value)}
            placeholder="Label..."
            onKeyDown={(e) => { if (e.key === "Enter") handleSave() }}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSaveOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!saveLabel.trim()}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
