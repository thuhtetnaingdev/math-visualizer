import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useApp } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { SettingsDialog } from "@/components/settings/SettingsDialog"
import {
  Plus,
  MessageSquare,
  Trash2,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Image,
} from "lucide-react"

export function Sidebar() {
  const {
    conversations,
    savedCanvases,
    createConversation,
    deleteConversation,
    darkMode,
    toggleDarkMode,
  } = useApp()
  const navigate = useNavigate()
  const { id: currentId } = useParams()
  const [collapsed, setCollapsed] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const handleNewChat = () => {
    const id = createConversation()
    navigate(`/chat/${id}`)
  }

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-2 border-r bg-sidebar p-2 w-14 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(false)}
          title="Expand sidebar"
        >
          <PanelLeftOpen className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={handleNewChat} title="New chat">
          <Plus className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => navigate("/canvas")} title="Canvas">
          <Image className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)} title="Settings">
          <Settings className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleDarkMode} title="Toggle theme">
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
        <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      </div>
    )
  }

  return (
    <div className="flex flex-col border-r bg-sidebar w-64 shrink-0 h-full">
      <div className="flex items-center justify-between p-3">
        <Button variant="ghost" size="icon" onClick={() => setCollapsed(true)} title="Collapse sidebar">
          <PanelLeftClose className="h-5 w-5" />
        </Button>
        <Button variant="outline" size="sm" onClick={handleNewChat} className="gap-1.5">
          <Plus className="h-4 w-4" />
          New Chat
        </Button>
      </div>
      <Separator />
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-0.5 p-2">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => navigate(`/chat/${conv.id}`)}
              className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-sm cursor-pointer transition-colors hover:bg-sidebar-accent overflow-hidden ${
                conv.id === currentId
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground"
              }`}
            >
              <MessageSquare className="h-4 w-4 shrink-0" />
              <span className="truncate flex-1 min-w-0">{conv.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  deleteConversation(conv.id)
                  if (conv.id === currentId) navigate("/chat/new")
                }}
                className="shrink-0 p-0.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-muted-foreground hover:text-red-600 dark:hover:text-red-400"
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {conversations.length === 0 && (
            <p className="text-xs text-muted-foreground px-3 py-4 text-center">
              No conversations yet. Start a new chat!
            </p>
          )}
        </div>
      </ScrollArea>
      <Separator />
      <button
        onClick={() => navigate("/canvas")}
        className="flex items-center gap-2 px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
      >
        <Image className="h-4 w-4" />
        <span className="flex-1 text-left">Canvas</span>
        {savedCanvases.length > 0 && (
          <span className="text-xs text-muted-foreground">{savedCanvases.length}</span>
        )}
      </button>
      <Separator />
      <div className="flex items-center justify-between p-3">
        <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)} title="Settings">
          <Settings className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleDarkMode} title="Toggle theme">
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  )
}
