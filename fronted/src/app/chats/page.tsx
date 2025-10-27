'use client'

import { useState, useEffect, useRef } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { useAuth } from '@/providers/AuthProvider'
import { useWebSocketContext } from '@/providers/WebSocketProvider'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import OfferMessage from '@/components/OfferMessage'
import { formatTime } from '@/utils/timeUtils'
import { ApiClient } from '@/lib/api'
import DebugWindow from '@/components/DebugWindow'

interface Chat {
  id: number
  customer_id: number
  executor_id: number
  customer_name: string
  customer_nickname: string
  executor_name: string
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
  sender_nickname: string
  created_at: string
  type?: string
  order_id?: number
  offer_price?: number
}

export default function ChatsPage() {
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null)
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [orderInfo, setOrderInfo] = useState<any>(null)
  
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const searchParams = useSearchParams()
  const { 
    isConnected, 
    connectionStatus, 
    chats, 
    messages, 
    notifications, 
    unreadCount,
    sendChatMessage, 
    getChatMessages, 
    getChats,
    clearNotifications 
  } = useWebSocketContext()
  const router = useRouter()

  // Проверяем аутентификацию только после завершения загрузки
  useEffect(() => {
    if (!authLoading && !isAuthenticated && !user) {
      console.log('Redirecting to login - authLoading:', authLoading, 'isAuthenticated:', isAuthenticated, 'user:', user)
      router.push('/login')
    }
  }, [authLoading, isAuthenticated, user, router])

  // Загружаем чаты при подключении WebSocket
  useEffect(() => {
    if (isConnected) {
      getChats()
    }
  }, [isConnected, getChats])

  // Обрабатываем параметр chat_id из URL
  useEffect(() => {
    const chatId = searchParams.get('chat_id')
    if (chatId && chats.length > 0) {
      const chatIdNum = parseInt(chatId)
      const chat = chats.find(c => c.id === chatIdNum)
      if (chat) {
        setSelectedChat(chat)
      }
    }
  }, [searchParams, chats])

  // Загружаем сообщения при выборе чата
  useEffect(() => {
    if (selectedChat && isConnected) {
      getChatMessages(selectedChat.id)
    }
  }, [selectedChat, isConnected, getChatMessages])

  // Автоматический скролл к последнему сообщению
  useEffect(() => {
    scrollToBottom()
  }, [messages, selectedChat])

  // Очищаем уведомления при входе на страницу
  useEffect(() => {
    clearNotifications()
  }, [clearNotifications])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedChat) return

    // Проверяем статус WebSocket
    if (connectionStatus !== 'connected') {
      console.error('WebSocket not connected, status:', connectionStatus)
      alert('Нет соединения с сервером. Попробуйте переподключиться.')
      return
    }

    try {
      const success = sendChatMessage(selectedChat.id, newMessage)
      if (success) {
        setNewMessage('')
        console.log('Message sent successfully')
      } else {
        console.error('Failed to send message via WebSocket')
        alert('Не удалось отправить сообщение. Проверьте соединение.')
      }
    } catch (err) {
      console.error('Error sending message:', err)
      alert('Ошибка при отправке сообщения')
    }
  }

  const handleChatSelect = (chat: Chat) => {
    setSelectedChat(chat)
  }


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // Функция для получения информации о заказе
  const fetchOrderInfo = async (orderId: number) => {
    try {
      const apiClient = new ApiClient()
      const order = await apiClient.getOrder(orderId)
      setOrderInfo(order)
    } catch (error) {
      console.error('Error fetching order info:', error)
    }
  }

  if (authLoading) {
    return (
      <>
        <Header />
        <main className="chats-page">
          <div className="chats-container">
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Проверка авторизации...</p>
            </div>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  if (!isAuthenticated || !user) {
    return null
  }

  // Получаем сообщения для выбранного чата
  const currentMessages = selectedChat ? (messages[selectedChat.id] || []) : []

  return (
    <>
      <Header />
      
      <main className="chats-page">
        <div className="chats-container">
          <div className="chats-sidebar">
            <div className="chats-header">
              <div className="chats-title">
                <h2>Чаты</h2>
                <div className={`connection-status ${connectionStatus}`}>
                  {connectionStatus === 'connected' && <span className="status-indicator">🟢</span>}
                  {connectionStatus === 'connecting' && <span className="status-indicator">🟡</span>}
                  {connectionStatus === 'disconnected' && <span className="status-indicator">🔴</span>}
                  {connectionStatus === 'error' && <span className="status-indicator">🔴</span>}
                  {unreadCount > 0 && <span className="unread-badge">{unreadCount}</span>}
                </div>
              </div>
              <button className="new-chat-btn">+ Новый чат</button>
            </div>
            
            <div className="chats-list">
              {connectionStatus === 'connecting' ? (
                <div className="loading-container">
                  <div className="loading-spinner"></div>
                  <p>Подключение к чатам...</p>
                </div>
              ) : connectionStatus === 'error' ? (
                <div className="error-container">
                  <p>Ошибка подключения к чатам</p>
                  <button onClick={() => window.location.reload()} className="retry-btn">
                    Переподключиться
                  </button>
                </div>
              ) : chats.length > 0 ? (
                chats.map((chat) => (
                  <div
                    key={chat.id}
                    className={`chat-item ${selectedChat?.id === chat.id ? 'active' : ''}`}
                    onClick={() => handleChatSelect(chat)}
                  >
                    <div className="chat-avatar">
                      {chat.customer_id === user?.id ? 
                        chat.executor_name.charAt(0) : 
                        chat.customer_name.charAt(0)
                      }
                    </div>
                    <div className="chat-info">
                      <div className="chat-name">
                        {chat.customer_id === user?.id ? 
                          chat.executor_name : 
                          chat.customer_name
                        }
                      </div>
                      <div className="chat-last-message">
                        {chat.last_message?.text || 'Нет сообщений'}
                      </div>
                    </div>
                    <div className="chat-time">
                      {chat.last_message ? formatTime(chat.last_message.created_at) : ''}
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <p>У вас пока нет чатов</p>
                </div>
              )}
            </div>
          </div>

          <div className="chat-main">
            {selectedChat ? (
              <>
                <div className="chat-header">
                  <Link 
                    href={`/users/${selectedChat.customer_id === user?.id ? 
                      selectedChat.executor_nickname : 
                      selectedChat.customer_nickname
                    }`}
                    className="chat-user-info-link"
                  >
                    <div className="chat-user-info">
                      <div className="chat-user-avatar">
                        {selectedChat.customer_id === user?.id ? 
                          selectedChat.executor_name.charAt(0) : 
                          selectedChat.customer_name.charAt(0)
                        }
                      </div>
                      <div className="chat-user-details">
                        <h3>
                          {selectedChat.customer_id === user?.id ? 
                            selectedChat.executor_name : 
                            selectedChat.customer_name
                          }
                        </h3>
                        <p>
                          @{selectedChat.customer_id === user?.id ? 
                            selectedChat.executor_nickname : 
                            selectedChat.customer_nickname
                          }
                        </p>
                      </div>
                    </div>
                  </Link>
                </div>

                <div className="chat-messages">
                  {currentMessages.length > 0 ? (
                    currentMessages.map((message) => {
                      // Отладочная информация отключена для предотвращения спама
                      // console.log('Processing message:', {
                      //   id: message.id,
                      //   type: message.type,
                      //   order_id: message.order_id,
                      //   sender_id: message.sender_id,
                      //   text: message.text?.substring(0, 50) + '...'
                      // })
                      
                      // Проверяем, является ли сообщение откликом
                      if (message.type === 'offer' && message.offer_price) {
                        // Автоматическая загрузка информации о заказе отключена для предотвращения спама
                        // if (message.order_id) {
                        //   fetchOrderInfo(message.order_id)
                        // }
                        
                        // Логика от обратного: если не ваше сообщение - вы создатель заказа
                        const isOwnMessage = message.sender_id === user?.id
                        const isOrderOwner = !isOwnMessage  // Если не ваше сообщение - вы создатель заказа
                        const isExecutor = isOwnMessage     // Если ваше сообщение - вы исполнитель
                        
                        // Отладочная информация
                        console.log('Rendering OfferMessage:', {
                          messageId: message.id,
                          senderId: message.sender_id,
                          userId: user?.id,
                          selectedChatId: selectedChat?.id,
                          customerId: selectedChat?.customer_id,
                          executorId: selectedChat?.executor_id,
                          isOwnMessage,
                          isOrderOwner,
                          isExecutor,
                          orderStatus: orderInfo?.status
                        })
                        
                        return (
                          <OfferMessage
                            key={message.id}
                            message={message}
                            isOwnMessage={isOwnMessage}
                            isOrderOwner={isOrderOwner}
                            isExecutor={isExecutor}
                            orderStatus={orderInfo?.status}
                            onCancel={() => {
                              // Обновляем список сообщений после отмены отклика
                              if (selectedChat) {
                                getChatMessages(selectedChat.id)
                              }
                            }}
                            onAccept={() => {
                              // Обновляем список сообщений после принятия отклика
                              if (selectedChat) {
                                getChatMessages(selectedChat.id)
                              }
                            }}
                            onSubmitForReview={() => {
                              // Обновляем список сообщений после сдачи заказа
                              if (selectedChat) {
                                getChatMessages(selectedChat.id)
                              }
                            }}
                          />
                        )
                      }
                      
                      // Обычное сообщение
                      return (
                        <div
                          key={message.id}
                          className={`message ${message.sender_id === user?.id ? 'sent' : 'received'}`}
                        >
                          <div className="message-content">
                            <div className="message-text">{message.text}</div>
                            <div className="message-time">
                              {formatTime(message.created_at)}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="empty-state">
                      <p>Начните общение</p>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="chat-input">
                  {connectionStatus !== 'connected' && (
                    <div className="websocket-status-warning">
                      <span>⚠️ Нет соединения с сервером</span>
                      <button onClick={() => window.location.reload()} className="reconnect-btn">
                        Переподключиться
                      </button>
                    </div>
                  )}
                  <input
                    type="text"
                    placeholder={connectionStatus === 'connected' ? "Введите сообщение..." : "Нет соединения с сервером"}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    disabled={connectionStatus !== 'connected'}
                  />
                  <button 
                    onClick={handleSendMessage} 
                    disabled={!newMessage.trim() || connectionStatus !== 'connected'}
                  >
                    {connectionStatus === 'connected' ? 'Отправить' : 'Нет соединения'}
                  </button>
                </div>
              </>
            ) : (
              <div className="no-chat-selected">
                <h3>Выберите чат</h3>
                <p>Выберите чат из списка слева, чтобы начать общение</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
      
      {/* Debug Window - временно отключено */}
      {/* <DebugWindow 
        messages={currentMessages}
        selectedChat={selectedChat}
        user={user}
        orderInfo={orderInfo}
      /> */}

      <style jsx>{`
        .chats-page {
          min-height: 100vh;
          background: #f8f9fa;
          padding: 2rem 0;
        }

        .chats-container {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 350px 1fr;
          gap: 0;
          background: white;
          border-radius: 15px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          overflow: hidden;
          height: 80vh;
        }

        .chats-sidebar {
          border-right: 1px solid #e0e0e0;
          display: flex;
          flex-direction: column;
        }

        .chats-header {
          padding: 1.5rem;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .chats-header h2 {
          margin: 0;
          color: #333;
          font-size: 1.5rem;
        }

        .new-chat-btn {
          background: #1ed760;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .new-chat-btn:hover {
          background: #18b853;
        }

        .chats-list {
          flex: 1;
          overflow-y: auto;
        }

        .chat-item {
          display: flex;
          align-items: center;
          padding: 1rem 1.5rem;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .chat-item:hover {
          background: #f8f9fa;
        }

        .chat-item.active {
          background: #e8f5e8;
          border-right: 3px solid #1ed760;
        }

        .chat-avatar {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: #1ed760;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.2rem;
          margin-right: 1rem;
        }

        .chat-info {
          flex: 1;
          min-width: 0;
        }

        .chat-name {
          font-weight: 600;
          color: #333;
          margin-bottom: 0.25rem;
        }

        .chat-last-message {
          color: #666;
          font-size: 0.9rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .chat-time {
          color: #999;
          font-size: 0.8rem;
          white-space: nowrap;
        }

        .chat-main {
          display: flex;
          flex-direction: column;
          height: 100%;
          min-height: 0;
        }

        .chat-header {
          padding: 1.5rem;
          border-bottom: 1px solid #e0e0e0;
          background: white;
        }

        .chat-user-info-link {
          text-decoration: none;
          color: inherit;
          display: block;
          transition: background-color 0.2s ease;
          border-radius: 8px;
          padding: 0.5rem;
          margin: -0.5rem;
        }

        .chat-user-info-link:hover {
          background-color: #f5f5f5;
        }

        .chat-user-info {
          display: flex;
          align-items: center;
        }

        .chat-user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #1ed760;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          margin-right: 1rem;
        }

        .chat-user-details h3 {
          margin: 0;
          color: #333;
          font-size: 1.1rem;
        }

        .chat-user-details p {
          margin: 0;
          color: #666;
          font-size: 0.9rem;
        }

        .chat-messages {
          flex: 1;
          padding: 1rem;
          overflow-y: auto;
          background: #f8f9fa;
          min-height: 0;
          max-height: calc(100vh - 200px);
        }

        .message {
          margin-bottom: 1rem;
          display: flex;
        }

        .message.sent {
          justify-content: flex-end;
        }

        .message.received {
          justify-content: flex-start;
        }

        .message-content {
          max-width: 70%;
          padding: 0.75rem 1rem;
          border-radius: 15px;
          position: relative;
        }

        .message.sent .message-content {
          background: #1ed760;
          color: white;
        }

        .message.received .message-content {
          background: white;
          color: #333;
          border: 1px solid #e0e0e0;
        }

        .message-text {
          margin-bottom: 0.25rem;
          line-height: 1.4;
        }

        .message-time {
          font-size: 0.8rem;
          opacity: 0.7;
        }

        .chat-input {
          padding: 1rem;
          border-top: 1px solid #e0e0e0;
          display: flex;
          gap: 1rem;
          background: white;
        }

        .chat-input input {
          flex: 1;
          padding: 0.75rem 1rem;
          border: 1px solid #e0e0e0;
          border-radius: 25px;
          outline: none;
          font-size: 1rem;
        }

        .chat-input input:focus {
          border-color: #1ed760;
        }

        .chat-input button {
          background: #1ed760;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 25px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .chat-input button:hover:not(:disabled) {
          background: #18b853;
        }

        .chat-input button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .websocket-status-warning {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #fff3cd;
          border: 1px solid #ffeaa7;
          border-radius: 8px;
          padding: 0.5rem 1rem;
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
          color: #856404;
        }

        .websocket-status-warning .reconnect-btn {
          background: #ff6b6b;
          color: white;
          border: none;
          padding: 0.25rem 0.75rem;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.8rem;
          transition: background 0.3s ease;
        }

        .websocket-status-warning .reconnect-btn:hover {
          background: #ff5252;
        }

        .no-chat-selected {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #666;
        }

        .no-chat-selected h3 {
          margin-bottom: 0.5rem;
          color: #333;
        }

        .chats-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .connection-status {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.8rem;
        }

        .status-indicator {
          font-size: 0.6rem;
        }

        .unread-badge {
          background: #ff4444;
          color: white;
          border-radius: 50%;
          padding: 0.2rem 0.4rem;
          font-size: 0.7rem;
          font-weight: bold;
          min-width: 1.2rem;
          text-align: center;
        }

        .loading-container,
        .error-container,
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          text-align: center;
          color: #666;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #e0e0e0;
          border-top: 4px solid #1ed760;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .retry-btn {
          background: #1ed760;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          cursor: pointer;
          margin-top: 1rem;
        }

        .retry-btn:hover {
          background: #18b853;
        }

        @media (max-width: 768px) {
          .chats-container {
            grid-template-columns: 1fr;
            height: 100vh;
          }

          .chats-sidebar {
            display: none;
          }
        }
      `}</style>
    </>
  )
}
