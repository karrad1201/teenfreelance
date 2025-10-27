"use client"

import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { useRouter, useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useAuth } from '@/providers/AuthProvider'
import { ApiClient } from '@/lib/api'
import { useWebSocketContext } from '@/providers/WebSocketProvider'

export default function RespondToOrderPage() {
  const router = useRouter()
  const params = useParams()
  const { isAuthenticated, user, loading: authLoading } = useAuth()
  const { getChats } = useWebSocketContext()
  const orderId = params.id as string
  
  const [order, setOrder] = useState<any>(null)
  const [formData, setFormData] = useState({
    message: '',
    price: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [hasExistingResponse, setHasExistingResponse] = useState(false)

  useEffect(() => {
    if (!authLoading && !isAuthenticated && !user) {
      console.log('Redirecting to login - authLoading:', authLoading, 'isAuthenticated:', isAuthenticated, 'user:', user)
      router.push('/login')
      return
    }
    if (isAuthenticated && user) {
      fetchOrder()
    }
  }, [orderId, isAuthenticated, user, authLoading, router])

  const fetchOrder = async () => {
    try {
      const apiClient = new ApiClient()
      const orderData = await apiClient.getOrder(parseInt(orderId))
      setOrder(orderData)
      
      // Проверяем, есть ли уже отклик от текущего пользователя
      try {
        // Пытаемся получить чаты пользователя и проверить, есть ли чат с заказчиком этого заказа
        const chats = await apiClient.getChats()
        const existingChat = chats.find(chat => 
          chat.customer_id === orderData.customer_id && 
          chat.executor_id === user?.id
        )
        
        if (existingChat) {
          // Проверяем, есть ли сообщение-отклик в этом чате
          const messages = await apiClient.getChatMessages(existingChat.id)
          const hasOfferMessage = messages.some(msg => 
            msg.type === 'offer' && msg.order_id === parseInt(orderId)
          )
          
          if (hasOfferMessage) {
            setHasExistingResponse(true)
          }
        }
      } catch (chatError) {
        console.log('Could not check existing responses:', chatError)
        // Не блокируем пользователя, если не можем проверить чаты
      }
    } catch (error) {
      console.error('Error fetching order:', error)
      setErrorMessage('Ошибка загрузки заказа')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    setIsSubmitting(true)
    setSubmitStatus('idle')
    setErrorMessage('')

    try {
      const apiClient = new ApiClient()
      const response = await apiClient.respondToOrder(parseInt(orderId), {
        message: formData.message,
        price: parseFloat(formData.price)
      })
      
      setSubmitStatus('success')
      
      // Принудительно обновляем список чатов
      setTimeout(() => {
        getChats()
      }, 500)
      
      setTimeout(() => {
        // Перенаправляем на страницу чатов с новым чатом
        if (response.chat_id) {
          router.push(`/chats?chat_id=${response.chat_id}`)
        } else {
          router.push('/chats')
        }
      }, 2000)
    } catch (error) {
      console.error('Error responding to order:', error)
      setSubmitStatus('error')
      setErrorMessage(error instanceof Error ? error.message : 'Ошибка отправки отклика')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push(`/orders/${orderId}`)
  }

  if (loading || authLoading) {
    return (
      <>
        <Header />
        <main className="respond-order-page">
          <div className="container">
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Загрузка заказа...</p>
            </div>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  if (!order) {
    return (
      <>
        <Header />
        <main className="respond-order-page">
          <div className="container">
            <div className="error-container">
              <h1>Заказ не найден</h1>
              <p>Возможно, заказ был удален или у вас нет доступа к нему.</p>
              <button onClick={() => router.push('/orders')} className="back-btn">
                Вернуться к заказам
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      
      <main className="respond-order-page">
        <div className="container">
          <div className="page-header">
            <button 
              onClick={() => router.push(`/orders/${orderId}`)} 
              className="back-button"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Назад к заказу
            </button>
            <h1>Откликнуться на заказ</h1>
            <p>Опишите ваше предложение и укажите цену за выполнение</p>
          </div>

          {hasExistingResponse && (
            <div className="warning-message">
              <div className="warning-icon">⚠️</div>
              <div className="warning-content">
                <h3>Вы уже откликались на этот заказ</h3>
                <p>Вы можете отменить свой отклик или дождаться ответа от заказчика.</p>
                <div className="warning-actions">
                  <button 
                    onClick={() => router.push('/chats')} 
                    className="warning-btn primary"
                  >
                    Перейти к чатам
                  </button>
                  <button 
                    onClick={() => router.push(`/orders/${orderId}`)} 
                    className="warning-btn secondary"
                  >
                    Вернуться к заказу
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="form-container">
            <div className="order-info">
              <h3>Информация о заказе</h3>
              <div className="order-card">
                <h4>{order.title}</h4>
                <p className="order-description">{order.description}</p>
                <div className="order-details">
                  <div className="detail-item">
                    <span className="label">Бюджет:</span>
                    <span className="value">{order.price} ₽</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Срок:</span>
                    <span className="value">{order.term} дней</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Категория:</span>
                    <span className="value">{order.category_name}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Заказчик:</span>
                    <span className="value">{order.customer_name}</span>
                  </div>
                </div>
              </div>
            </div>

            {submitStatus === 'success' && (
              <div className="success-message">
                <p>✅ Отклик успешно отправлен! Вы будете перенаправлены к чату.</p>
              </div>
            )}
            
            {submitStatus === 'error' && (
              <div className="error-message">
                <p>❌ {errorMessage}</p>
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="respond-form">
              <div className="form-section">
                <h3>Ваше предложение</h3>
                
                <div className="form-group">
                  <label htmlFor="message">Сообщение заказчику *</label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Опишите ваш опыт, подход к решению задачи и почему вы подходите для этого проекта..."
                    rows={6}
                    required
                    disabled={isSubmitting}
                  />
                  <span className="char-count">{formData.message.length}/1000</span>
                </div>

                <div className="form-group">
                  <label htmlFor="price">Ваша цена (₽) *</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="Укажите вашу цену за выполнение"
                    min="1"
                    required
                    disabled={isSubmitting}
                  />
                  <small className="form-hint">
                    Комиссия платформы: 5% от суммы заказа
                  </small>
                </div>
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  onClick={handleCancel}
                  className="cancel-btn"
                  disabled={isSubmitting}
                >
                  Отмена
                </button>
                <button 
                  type="submit" 
                  className="submit-btn"
                  disabled={isSubmitting}
                >
                  <span>{isSubmitting ? 'Отправка...' : 'Отправить отклик'}</span>
                  {!isSubmitting && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  )}
                </button>
              </div>
            </form>

            <div className="tips-sidebar">
              <div className="tips-card">
                <h4>💡 Советы для отклика</h4>
                <ul>
                  <li>Опишите ваш опыт в данной области</li>
                  <li>Укажите конкретные шаги решения</li>
                  <li>Предложите разумную цену</li>
                  <li>Будьте вежливы и профессиональны</li>
                  <li>Задайте уточняющие вопросы</li>
                </ul>
              </div>

              <div className="commission-card">
                <h4>💰 Комиссия платформы</h4>
                <p>С заказчика: 5% от суммы заказа</p>
                <p>С исполнителя: 5% от суммы заказа</p>
                <p className="note">Комиссия взимается только при успешном завершении заказа</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        .respond-order-page {
          min-height: 100vh;
          background: #f8f9fa;
          padding: 2rem 0;
        }

        .container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        .page-header {
          margin-bottom: 3rem;
        }

        .back-button {
          background: linear-gradient(135deg, #20ee79 0%, #1ad46b 100%);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
          text-decoration: none;
          box-shadow: 0 2px 8px rgba(32, 238, 121, 0.3);
        }

        .back-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(32, 238, 121, 0.4);
        }

        .page-header h1 {
          font-size: 2.5rem;
          color: #333;
          margin: 0 0 1rem 0;
          font-weight: 700;
        }

        .page-header p {
          color: #666;
          font-size: 1.1rem;
          margin: 0;
        }

        .form-container {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 3rem;
        }

        .order-info {
          margin-bottom: 2rem;
        }

        .order-info h3 {
          font-size: 1.3rem;
          color: #333;
          margin: 0 0 1rem 0;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #20ee79;
        }

        .order-card {
          background: white;
          border-radius: 15px;
          padding: 1.5rem;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          margin-bottom: 2rem;
        }

        .order-card h4 {
          font-size: 1.4rem;
          color: #333;
          margin: 0 0 1rem 0;
        }

        .order-description {
          color: #666;
          line-height: 1.6;
          margin-bottom: 1.5rem;
        }

        .order-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          padding: 0.5rem 0;
          border-bottom: 1px solid #f0f0f0;
        }

        .detail-item:last-child {
          border-bottom: none;
        }

        .label {
          color: #666;
          font-weight: 500;
        }

        .value {
          color: #333;
          font-weight: 600;
        }

        .respond-form {
          background: white;
          border-radius: 15px;
          padding: 2rem;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }

        .form-section {
          margin-bottom: 2rem;
        }

        .form-section h3 {
          font-size: 1.3rem;
          color: #333;
          margin: 0 0 1.5rem 0;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #20ee79;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          color: #333;
          font-weight: 600;
        }

        .form-group input,
        .form-group textarea {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 1rem;
          transition: border-color 0.3s ease;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #20ee79;
        }

        .form-group textarea {
          resize: none;
          min-height: 150px;
          max-height: 300px;
          overflow-y: auto;
        }

        .char-count {
          display: block;
          text-align: right;
          color: #888;
          font-size: 0.8rem;
          margin-top: 0.25rem;
        }

        .form-hint {
          display: block;
          color: #666;
          font-size: 0.9rem;
          margin-top: 0.25rem;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 2rem;
          padding-top: 1.5rem;
          border-top: 1px solid #eaeaea;
        }

        .cancel-btn {
          background: #6c757d;
          color: white;
          border: none;
          padding: 0.75rem 2rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          min-width: 120px;
        }

        .cancel-btn:hover {
          background: #5a6268;
          transform: translateY(-1px);
        }

        .submit-btn {
          background: linear-gradient(135deg, #20ee79 0%, #1ad46b 100%);
          color: white;
          border: none;
          padding: 0.75rem 2rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 700;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          min-width: 180px;
        }

        .submit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(32, 238, 121, 0.5);
        }

        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .success-message {
          background: #d4edda;
          border: 1px solid #c3e6cb;
          color: #155724;
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
        }

        .error-message {
          background: #f8d7da;
          border: 1px solid #f5c6cb;
          color: #721c24;
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
        }

        .tips-sidebar {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .tips-card, .commission-card {
          background: white;
          border-radius: 15px;
          padding: 1.5rem;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }

        .tips-card h4, .commission-card h4 {
          margin: 0 0 1rem 0;
          color: #333;
        }

        .tips-card ul {
          margin: 0;
          padding-left: 1.2rem;
          color: #666;
        }

        .tips-card li {
          margin-bottom: 0.5rem;
        }

        .commission-card p {
          margin: 0.5rem 0;
          color: #666;
        }

        .commission-card .note {
          font-size: 0.9rem;
          color: #888;
          font-style: italic;
        }

        .loading-container, .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
          text-align: center;
        }

        .loading-spinner {
          border: 4px solid rgba(0, 0, 0, 0.1);
          border-left-color: #20ee79;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        .warning-message {
          background: #fff3cd;
          border: 1px solid #ffeaa7;
          border-radius: 12px;
          padding: 1.5rem;
          margin: 1.5rem 0;
          display: flex;
          align-items: flex-start;
          gap: 1rem;
        }

        .warning-icon {
          font-size: 1.5rem;
          flex-shrink: 0;
        }

        .warning-content h3 {
          margin: 0 0 0.5rem 0;
          color: #856404;
          font-size: 1.1rem;
        }

        .warning-content p {
          margin: 0 0 1rem 0;
          color: #856404;
          font-size: 0.95rem;
        }

        .warning-actions {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        .warning-btn {
          padding: 0.5rem 1rem;
          border-radius: 8px;
          border: none;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.9rem;
        }

        .warning-btn.primary {
          background: #20ee79;
          color: white;
        }

        .warning-btn.primary:hover {
          background: #1dd66b;
        }

        .warning-btn.secondary {
          background: #f8f9fa;
          color: #6c757d;
          border: 1px solid #dee2e6;
        }

        .warning-btn.secondary:hover {
          background: #e9ecef;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .back-btn {
          background: #20ee79;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          margin-top: 1rem;
        }

        @media (max-width: 768px) {
          .form-container {
            grid-template-columns: 1fr;
            gap: 2rem;
          }

          .order-details {
            grid-template-columns: 1fr;
          }

          .form-actions {
            flex-direction: column;
          }

          .page-header h1 {
            font-size: 2rem;
          }

          .cancel-btn,
          .submit-btn {
            width: 100%;
            min-width: auto;
          }
        }
      `}</style>
    </>
  )
}
