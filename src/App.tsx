import { AppProvider, useApp } from "@/lib/store"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Sidebar } from "@/components/chat/Sidebar"
import { ChatArea } from "@/components/chat/ChatArea"
import { VisualizerPanel } from "@/components/visualizer/VisualizerPanel"

function AppLayout() {
  const { darkMode } = useApp()

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
        <Sidebar />
        <ChatArea />
        <VisualizerPanel />
      </div>
    </div>
  )
}

function App() {
  return (
    <AppProvider>
      <TooltipProvider delayDuration={200}>
        <AppLayout />
      </TooltipProvider>
    </AppProvider>
  )
}

export default App
