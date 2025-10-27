'use client'

import { createContext, useContext, ReactNode, useRef, useEffect, useState, useCallback } from 'react'

interface Chat {
  id: number
  customer_id: number
  executor_id: number
  customer_name: string
  executor_name: string
  customer_nickname: string
  executor_nickname: string
  created_at: string
  last_message?: {
    id: number
    text: string
    sender_id: number
    sender_name: string
    sender_nickname: string
    created_at: string
    type?: string
    order_id?: number
    offer_price?: number
  }
}

interface Message {
  id: number
  text: string
  sender_id: number
  sender_name: string
  created_at: string
  type?: string
  order_id?: number
  offer_price?: number
}

interface WebSocketContextType {
  isConnected: boolean
  connectionStatus: 'connected' | 'connecting' | 'disconnected' | 'error'
  reconnect: () => void
  send: (data: any) => void
  chats: Chat[]
  messages: Message[]
  notifications: any[]
  unreadCount: number
  sendChatMessage: (chatId: number, message: string) => boolean
  getChatMessages: (chatId: number) => void
  getChats: () => void
  clearNotifications: () => void
  sendUserMessage: (userId: number, message: string) => boolean
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined)

export const WebSocketProvider = ({ children }: { children: ReactNode }) => {
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'connecting' | 'disconnected' | 'error'>('disconnected')
  const [chats, setChats] = useState<Chat[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  
  const wsRef = useRef<WebSocket | null>(null)

  const connect = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    setConnectionStatus('connecting')
    
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws'
    const ws = new WebSocket(wsUrl)

    ws.onopen = () => {
      setConnectionStatus('connected')
    }

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      
      if (data.type === 'chats') {
        setChats(data.chats || [])
      } else if (data.type === 'messages') {
        setMessages(data.messages || [])
      } else if (data.type === 'new_message') {
        setMessages(prev => [...prev, data.message])
      } else if (data.type === 'notification') {
        setNotifications(prev => [...prev, data])
        setUnreadCount(prev => prev + 1)
      }
    }

    ws.onclose = () => {
      setConnectionStatus('disconnected')
    }

    ws.onerror = () => {
      setConnectionStatus('error')
    }

    wsRef.current = ws
  }

  const reconnect = () => {
    if (wsRef.current) {
      wsRef.current.close()
    }
    connect()
  }

  const send = useCallback((data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data))
      return true
    }
    return false
  }, [])

  const sendChatMessage = useCallback((chatId: number, message: string) => {
    return send({ type: 'chat_message', chat_id: chatId, message })
  }, [send])

  const sendUserMessage = useCallback((userId: number, message: string) => {
    return send({ type: 'user_message', user_id: userId, message })
  }, [send])

  const getChatMessages = useCallback((chatId: number) => {
    send({ type: 'get_messages', chat_id: chatId })
  }, [send])

  const getChats = useCallback(() => {
    send({ type: 'get_chats' })
  }, [send])

  const clearNotifications = useCallback(() => {
    setNotifications([])
    setUnreadCount(0)
  }, [])

  useEffect(() => {
    connect()
    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
    }
  }, [])

  return (
    <WebSocketContext.Provider value={{ 
      isConnected: connectionStatus === 'connected',
      connectionStatus,
      reconnect,
      send,
      chats,
      messages,
      notifications,
      unreadCount,
      sendChatMessage,
      getChatMessages,
      getChats,
      clearNotifications,
      sendUserMessage
    }}>
      {children}
    </WebSocketContext.Provider>
  )
}

export const useWebSocketContext = () => {
  const context = useContext(WebSocketContext)
  if (!context) {
    throw new Error('useWebSocketContext must be used within WebSocketProvider')
  }
  return context
}
