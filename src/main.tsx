import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AppProvider } from "@/lib/store"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppLayout } from "./App"
import { ChatArea } from "@/components/chat/ChatArea"
import { CanvasPage } from "@/components/visualizer/SavesPage"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <TooltipProvider delayDuration={200}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/chat/:id" element={<ChatArea />} />
              <Route path="/canvas" element={<CanvasPage />} />
              <Route path="*" element={<Navigate to="/chat/new" replace />} />
            </Route>
          </Routes>
        </TooltipProvider>
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
)
