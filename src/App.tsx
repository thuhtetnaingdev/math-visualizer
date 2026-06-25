import { useApp } from "@/lib/store"
import { useEffect } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { Sidebar } from "@/components/chat/Sidebar"
import { VisualizerPanel } from "@/components/visualizer/VisualizerPanel"

export function AppLayout() {
  const { darkMode } = useApp()
  const { pathname } = useLocation()
  const isCanvas = pathname === "/canvas"

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode)
  }, [darkMode])

  return (
      <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
        <Sidebar />
        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
        {!isCanvas && <VisualizerPanel />}
      </div>
  )
}
