import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from "react"

// ponytail: localStorage is enough for text conversations (5MB ~= 200+ chats)

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: number
}

export interface Message {
  id: string
  role: "user" | "assistant"
  content: string
}

export interface VisualizerData {
  html: string
}

export interface AppState {
  conversations: Conversation[]
  currentConversationId: string | null
  apiKey: string
  model: string
  isStreaming: boolean
  darkMode: boolean
  visualizerData: VisualizerData | null
  rightPanelOpen: boolean
}

interface AppContextValue extends AppState {
  setApiKey: (key: string) => void
  setModel: (model: string) => void
  createConversation: () => string
  selectConversation: (id: string) => void
  deleteConversation: (id: string) => void
  addMessage: (message: Message) => void
  updateLastAssistantMessage: (content: string) => void
  setIsStreaming: (v: boolean) => void
  toggleDarkMode: () => void
  setVisualizerData: (data: VisualizerData | null) => void
  toggleRightPanel: () => void
}

const initialState: AppState = {
  conversations: [],
  currentConversationId: null,
  apiKey: localStorage.getItem("deepseek_api_key") || "",
  model: localStorage.getItem("deepseek_model") || "deepseek-v4-pro",
  isStreaming: false,
  darkMode: localStorage.getItem("dark_mode") === "true",
  visualizerData: null,
  rightPanelOpen: true,
}

const AppContext = createContext<AppContextValue | null>(null)

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    // Load conversations synchronously on init
    try {
      const raw = localStorage.getItem("math_visualizer_conversations")
      if (raw) {
        const convs = JSON.parse(raw)
        if (Array.isArray(convs) && convs.length > 0) {
          return { ...initialState, conversations: convs }
        }
      }
    } catch { /* ignore */ }
    return initialState
  })

  const persistTimer = useRef(0)
  const persist = useCallback((convs: Conversation[]) => {
    try { localStorage.setItem("math_visualizer_conversations", JSON.stringify(convs)) } catch {}
  }, [])
  const persistDebounced = useCallback((convs: Conversation[]) => {
    clearTimeout(persistTimer.current)
    persistTimer.current = window.setTimeout(() => persist(convs), 500)
  }, [persist])

  const setApiKey = useCallback((key: string) => {
    localStorage.setItem("deepseek_api_key", key)
    setState((s) => ({ ...s, apiKey: key }))
  }, [])

  const setModel = useCallback((model: string) => {
    localStorage.setItem("deepseek_model", model)
    setState((s) => ({ ...s, model }))
  }, [])

  const createConversation = useCallback((): string => {
    const id = generateId()
    setState((s) => {
      const convs = [{ id, title: "New Chat", messages: [], createdAt: Date.now() }, ...s.conversations]
      persist(convs)
      return { ...s, conversations: convs, currentConversationId: id }
    })
    return id
  }, [persist])

  const selectConversation = useCallback((id: string) => {
    setState((s) => ({ ...s, currentConversationId: id }))
  }, [])

  const deleteConversation = useCallback((id: string) => {
    setState((s) => {
      const filtered = s.conversations.filter((c) => c.id !== id)
      persist(filtered)
      const newCurrentId = s.currentConversationId === id
        ? (filtered[0]?.id || null)
        : s.currentConversationId
      return { ...s, conversations: filtered, currentConversationId: newCurrentId }
    })
  }, [persist])

  const addMessage = useCallback((message: Message) => {
    setState((s) => {
      const convs = s.conversations.map((c) => {
        if (c.id !== s.currentConversationId) return c
        const newMessages = [...c.messages, message]
        const title = c.messages.length === 0 && message.role === "user"
          ? message.content.slice(0, 40) + (message.content.length > 40 ? "..." : "")
          : c.title
        return { ...c, messages: newMessages, title }
      })
      persist(convs)
      return { ...s, conversations: convs }
    })
  }, [persist])

  const updateLastAssistantMessage = useCallback((content: string) => {
    setState((s) => {
      const convs = s.conversations.map((c) => {
        if (c.id !== s.currentConversationId) return c
        const msgs = [...c.messages]
        if (msgs.length > 0 && msgs[msgs.length - 1].role === "assistant") {
          msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], content }
        }
        return { ...c, messages: msgs }
      })
      persistDebounced(convs)
      return { ...s, conversations: convs }
    })
  }, [persistDebounced])

  const setIsStreaming = useCallback((v: boolean) => {
    setState((s) => ({ ...s, isStreaming: v }))
  }, [])

  const toggleDarkMode = useCallback(() => {
    setState((s) => {
      const newVal = !s.darkMode
      localStorage.setItem("dark_mode", String(newVal))
      return { ...s, darkMode: newVal }
    })
  }, [])

  const setVisualizerData = useCallback((data: VisualizerData | null) => {
    setState((s) => ({ ...s, visualizerData: data }))
  }, [])

  const toggleRightPanel = useCallback(() => {
    setState((s) => ({ ...s, rightPanelOpen: !s.rightPanelOpen }))
  }, [])

  return (
    <AppContext.Provider
      value={{
        ...state,
        setApiKey,
        setModel,
        createConversation,
        selectConversation,
        deleteConversation,
        addMessage,
        updateLastAssistantMessage,
        setIsStreaming,
        toggleDarkMode,
        setVisualizerData,
        toggleRightPanel,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}
