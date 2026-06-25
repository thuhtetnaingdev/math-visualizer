import { useEffect, useRef } from "react"
import { useParams } from "react-router-dom"
import { useApp } from "@/lib/store"
import { MessageBubble } from "./MessageBubble"
import { WelcomeScreen } from "./WelcomeScreen"
import { ChatInput } from "./ChatInput"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"

export function ChatArea() {
  const { id } = useParams<{ id: string }>()
  const { conversations, isStreaming, selectConversation, deleteConversation } = useApp()
  const viewportRef = useRef<HTMLDivElement>(null)

  // Sync URL param to store
  useEffect(() => {
    if (id && id !== "new") selectConversation(id)
  }, [id, selectConversation])

  const currentConv = conversations.find((c) => c.id === id)
  const messages = currentConv?.messages || []
  const isEmpty = !id || id === "new" || messages.length === 0

  useEffect(() => {
    const viewport = viewportRef.current
    if (viewport) {
      viewport.scrollTop = viewport.scrollHeight
    }
  }, [messages, isStreaming])

  return (
    <div className="flex flex-col flex-1 h-full min-w-0">
      {!isEmpty && (
        <div className="flex items-center justify-between px-4 py-2 border-b shrink-0">
          <span className="text-sm font-medium truncate">
            {currentConv?.title ?? "Chat"}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={() => id && deleteConversation(id)}
            title="Delete conversation"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}
      <ScrollArea className="flex-1" viewportRef={viewportRef}>
        <div className="max-w-3xl mx-auto px-4 py-6">
          {isEmpty ? (
            <WelcomeScreen />
          ) : (
            <div className="flex flex-col gap-6">
              {messages.map((msg, idx) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isLast={idx === messages.length - 1}
                />
              ))}
            </div>
          )}
        </div>
      </ScrollArea>
      <ChatInput />
    </div>
  )
}
