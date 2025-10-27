'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/providers/AuthProvider'
import { useWebSocketContext } from '@/providers/WebSocketProvider'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

export default function StartChatPage() {
  const params = useParams()
  const router = useRouter()
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const { sendUserMessage, getChatMessages, getChats } = useWebSocketContext()
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const userId = params.id as string

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, authLoading, router])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user) return

    try {
      setLoading(true)
      setError(null)

      // Отправляем сообщение пользователю через WebSocket
      const success = sendUserMessage(parseInt(userId), newMessage)
      if (success) {
        setNewMessage('')
        // Перенаправляем на страницу чатов
        router.push('/chats')
      } else {
        setError('Не удалось отправить сообщение')
      }
    } catch (err) {
      console.error('Error sending message:', err)
      setError('Ошибка при отправке сообщения')
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return (
      <>
        <Header />
        <main className="loading-container">
          <div className="loading-spinner"></div>
          <p>Загрузка...</p>
        </main>
        <Footer />
      </>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <>
      <Header />
      
      <main className="start-chat-page">
        <div className="start-chat-container">
          <div className="start-chat-header">
            <h1>Написать сообщение</h1>
            <p>Начните общение с пользователем</p>
          </div>

          <div className="start-chat-form">
            <div className="form-group">
              <label htmlFor="message">Ваше сообщение:</label>
              <textarea
                id="message"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Введите ваше сообщение..."
                rows={4}
                disabled={loading}
              />
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <div className="form-actions">
              <button
                onClick={() => router.back()}
                className="btn-secondary"
                disabled={loading}
              >
                Назад
              </button>
              <button
                onClick={handleSendMessage}
                className="btn-primary"
                disabled={!newMessage.trim() || loading}
              >
                {loading ? 'Отправка...' : 'Отправить сообщение'}
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        .start-chat-page {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 2rem;
          background-color: #f0f2f5;
          min-height: 60vh;
        }

        .start-chat-container {
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
          padding: 2rem;
          max-width: 600px;
          width: 100%;
        }

        .start-chat-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .start-chat-header h1 {
          margin: 0 0 0.5rem 0;
          color: #333;
          font-size: 1.8rem;
        }

        .start-chat-header p {
          margin: 0;
          color: #666;
          font-size: 1rem;
        }

        .start-chat-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-group label {
          font-weight: 600;
          color: #333;
        }

        .form-group textarea {
          padding: 0.75rem;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          font-size: 1rem;
          resize: vertical;
          min-height: 100px;
        }

        .form-group textarea:focus {
          outline: none;
          border-color: #1ed760;
        }

        .form-group textarea:disabled {
          background-color: #f5f5f5;
          cursor: not-allowed;
        }

        .error-message {
          background-color: #fee;
          color: #c33;
          padding: 0.75rem;
          border-radius: 8px;
          border: 1px solid #fcc;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
        }

        .btn-primary,
        .btn-secondary {
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
        }

        .btn-primary {
          background-color: #1ed760;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background-color: #18b853;
        }

        .btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-secondary {
          background-color: #f5f5f5;
          color: #333;
          border: 1px solid #e0e0e0;
        }

        .btn-secondary:hover:not(:disabled) {
          background-color: #e0e0e0;
        }

        .btn-secondary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          color: #666;
        }

        .loading-spinner {
          border: 4px solid rgba(0, 0, 0, 0.1);
          border-left-color: #1ed760;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </>
  )
}
