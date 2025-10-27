'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import ChatButton from '@/components/ChatButton'
import { useAuth } from '@/providers/AuthProvider'
import { ApiClient } from '@/lib/api'
import { useFavoriteStatus } from '@/hooks/useFavorites'

interface Order {
  id: number
  title: string
  description: string
  price: number
  term: number
  status: string
  priority: string
  responses: number
  created_at: string
  customer_id: number
  executor_id?: number
  category_id: number
  category_name: string
  customer_name: string
  customer_nickname: string
}

export default function OrderPage() {
  const params = useParams()
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Хук для работы с избранным - только когда заказ загружен
  const { isFavorite, favoriteCount, loading: favoriteLoading, toggleFavorite } = useFavoriteStatus(
    order?.id || -1  // Используем -1 вместо 0, чтобы хук не делал запросы
  )

  useEffect(() => {
    if (params.id) {
      const orderId = Number(params.id)
      if (!isNaN(orderId) && orderId > 0) {
        fetchOrder(orderId)
      } else {
        console.error('Invalid order ID:', params.id)
        setError('Неверный ID заказа')
        setLoading(false)
      }
    }
  }, [params.id])

  const fetchOrder = async (orderId: number) => {
    try {
      setLoading(true)
      setError(null)
      
      // Реальный вызов API
      const apiClient = new ApiClient()
      const orderData = await apiClient.getOrder(orderId)
      
      setOrder(orderData)
    } catch (err) {
      console.error('Error fetching order:', err)
      setError('Ошибка загрузки заказа')
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU').format(price)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU')
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      OPEN: { text: 'Открыт', className: 'status-open' },
      WORK: { text: 'В работе', className: 'status-work' },
      REVIEW: { text: 'На проверке', className: 'status-review' },
      CLOSE: { text: 'Закрыт', className: 'status-close' },
    }

    const config = statusConfig[status as keyof typeof statusConfig] || { text: status, className: 'status-default' }
    
    return (
      <span className={`status-badge ${config.className}`}>
        {config.text}
      </span>
    )
  }

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      BASE: { text: 'Обычный', className: 'priority-base' },
      PREMIUM: { text: 'Премиум', className: 'priority-premium' },
      EXPRESS: { text: 'Срочный', className: 'priority-express' },
      NEW: { text: 'Новый', className: 'priority-new' },
    }

    const config = priorityConfig[priority as keyof typeof priorityConfig] || { text: priority, className: 'priority-default' }
    
    return (
      <span className={`priority-badge ${config.className}`}>
        {config.text}
      </span>
    )
  }

  if (loading) {
    return (
      <>
        <Header />
        <main className="order-page">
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

  if (error || !order) {
    return (
      <>
        <Header />
        <main className="order-page">
          <div className="container">
            <div className="error-container">
              <h3>Ошибка загрузки</h3>
              <p>{error || 'Заказ не найден'}</p>
              <button onClick={() => router.push('/orders')} className="retry-button">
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
      
      <main className="order-page">
        <div className="container">
          <div className="order-header">
            <button 
              onClick={() => router.back()} 
              className="back-button"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Назад
            </button>
            
            <div className="order-badges">
              {getStatusBadge(order.status)}
              {getPriorityBadge(order.priority)}
            </div>
          </div>

          <div className="order-content">
            <div className="order-main">
              <div className="order-card">
                <div className="order-card__header">
                  <h1>{order.title}</h1>
                  <div className="order-price">
                    {formatPrice(order.price)} ₽
                  </div>
                </div>

                <div className="order-card__content">
                  <div className="order-description">
                    <h3>Описание заказа</h3>
                    <p>{order.description}</p>
                  </div>

                  <div className="order-details">
                    <div className="detail-item">
                      <span className="detail-label">Срок выполнения:</span>
                      <span className="detail-value">{order.term} дней</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Категория:</span>
                      <span className="detail-value">{order.category_name}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Откликов:</span>
                      <span className="detail-value">{order.responses}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Дата создания:</span>
                      <span className="detail-value">{formatDate(order.created_at)}</span>
                    </div>
                  </div>
                </div>

                <div className="order-card__footer">
                  <div className="order-author">
                    <div className="author-info">
                      <div className="author-avatar">
                        {order.customer_name.charAt(0)}
                      </div>
                      <div className="author-details">
                        <h4>{order.customer_name}</h4>
                        <p>@{order.customer_nickname}</p>
                      </div>
                    </div>
                    <div className="author-rating">
                      <span>⭐ 4.8</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="order-sidebar">
              <div className="sidebar-card">
                <h3>Действия</h3>
                <div className="action-buttons">
                  {order.status === 'OPEN' && (
                    <button 
                      className="action-btn primary"
                      onClick={() => router.push(`/orders/${order.id}/respond`)}
                    >
                      Откликнуться на заказ
                    </button>
                  )}
                  
                  <ChatButton
                    orderId={order.id}
                    customerId={order.customer_id}
                    customerName={order.customer_name}
                    customerNickname={order.customer_nickname}
                    className="action-btn chat"
                  />
                  
                  <button 
                    className={`action-btn ${isFavorite ? 'favorite' : 'secondary'}`}
                    onClick={toggleFavorite}
                    disabled={favoriteLoading}
                  >
                    {favoriteLoading ? (
                      <>
                        <div className="loading-spinner-small"></div>
                        <span>Загрузка...</span>
                      </>
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          {isFavorite ? (
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                          ) : (
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                          )}
                        </svg>
                        <span>{isFavorite ? 'В избранном' : 'Добавить в избранное'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="sidebar-card">
                <h3>Информация о заказчике</h3>
                <div className="customer-info">
                  <div className="customer-avatar">
                    {order.customer_name.charAt(0)}
                  </div>
                  <div className="customer-details">
                    <h4>{order.customer_name}</h4>
                    <p>@{order.customer_nickname}</p>
                    <div className="customer-stats">
                      <span>Рейтинг: 4.8</span>
                      <span>Заказов: 15</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="sidebar-card">
                <h3>Безопасность</h3>
                <div className="security-info">
                  <div className="security-item">
                    <span className="security-icon">🛡️</span>
                    <span>Безопасная сделка</span>
                  </div>
                  <div className="security-item">
                    <span className="security-icon">💰</span>
                    <span>Гарантия возврата</span>
                  </div>
                  <div className="security-item">
                    <span className="security-icon">⚖️</span>
                    <span>Арбитраж споров</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        .order-page {
          min-height: 100vh;
          background: #f8f9fa;
          padding: 2rem 0;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
        }

        .order-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .back-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: white;
          border: 1px solid #e0e0e0;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .back-button:hover {
          background: #f8f9fa;
          border-color: #1ed760;
        }

        .order-badges {
          display: flex;
          gap: 1rem;
        }

        .order-content {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 2rem;
        }

        .order-card {
          background: white;
          border-radius: 15px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          overflow: hidden;
        }

        .order-card__header {
          padding: 2rem;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .order-card__header h1 {
          margin: 0;
          color: #333;
          font-size: 1.8rem;
          line-height: 1.3;
          flex: 1;
        }

        .order-price {
          font-size: 2rem;
          font-weight: 700;
          color: #1ed760;
          margin-left: 1rem;
        }

        .order-card__content {
          padding: 2rem;
        }

        .order-description h3 {
          margin: 0 0 1rem 0;
          color: #333;
          font-size: 1.2rem;
        }

        .order-description p {
          color: #666;
          line-height: 1.6;
          margin: 0;
        }

        .order-details {
          margin-top: 2rem;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .detail-label {
          color: #666;
          font-size: 0.9rem;
        }

        .detail-value {
          color: #333;
          font-weight: 600;
        }

        .order-card__footer {
          padding: 2rem;
          border-top: 1px solid #e0e0e0;
          background: #f8f9fa;
        }

        .order-author {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .author-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .author-avatar {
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
        }

        .author-details h4 {
          margin: 0;
          color: #333;
          font-size: 1.1rem;
        }

        .author-details p {
          margin: 0;
          color: #666;
          font-size: 0.9rem;
        }

        .author-rating {
          color: #1ed760;
          font-weight: 600;
        }

        .order-sidebar {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .sidebar-card {
          background: white;
          border-radius: 15px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          padding: 1.5rem;
        }

        .sidebar-card h3 {
          margin: 0 0 1rem 0;
          color: #333;
          font-size: 1.1rem;
        }

        .action-buttons {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .action-btn {
          padding: 0.75rem 1rem;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          text-decoration: none;
          text-align: center;
        }

        .action-btn.primary {
          background: #1ed760;
          color: white;
        }

        .action-btn.primary:hover {
          background: #18b853;
        }

        .action-btn.chat {
          background: #007bff;
          color: white;
        }

        .action-btn.chat:hover {
          background: #0056b3;
        }

        .action-btn.secondary {
          background: #f8f9fa;
          color: #333;
          border: 1px solid #e0e0e0;
        }

        .action-btn.secondary:hover {
          background: #e9ecef;
        }

        .action-btn.favorite {
          background: #ff6b6b;
          color: white;
          border: 1px solid #ff6b6b;
        }

        .action-btn.favorite:hover {
          background: #ff5252;
        }

        .action-btn.favorite svg {
          fill: currentColor;
        }

        .loading-spinner-small {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid currentColor;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-right: 0.5rem;
        }

        .customer-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .customer-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #1ed760;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }

        .customer-details h4 {
          margin: 0;
          color: #333;
          font-size: 1rem;
        }

        .customer-details p {
          margin: 0;
          color: #666;
          font-size: 0.9rem;
        }

        .customer-stats {
          display: flex;
          gap: 1rem;
          margin-top: 0.5rem;
          font-size: 0.8rem;
          color: #666;
        }

        .security-info {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .security-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #666;
          font-size: 0.9rem;
        }

        .security-icon {
          font-size: 1.2rem;
        }

        .status-badge, .priority-badge {
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .status-open {
          background: #d4edda;
          color: #155724;
        }

        .status-work {
          background: #fff3cd;
          color: #856404;
        }

        .status-review {
          background: #d1ecf1;
          color: #0c5460;
        }

        .status-close {
          background: #f8d7da;
          color: #721c24;
        }

        .priority-base {
          background: #e2e3e5;
          color: #383d41;
        }

        .priority-premium {
          background: #d4edda;
          color: #155724;
        }

        .priority-express {
          background: #f8d7da;
          color: #721c24;
        }

        .priority-new {
          background: #cce5ff;
          color: #004085;
        }

        .loading-container,
        .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem;
          text-align: center;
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

        .retry-button {
          background: #1ed760;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          cursor: pointer;
          margin-top: 1rem;
        }

        .retry-button:hover {
          background: #18b853;
        }

        @media (max-width: 768px) {
          .order-content {
            grid-template-columns: 1fr;
          }

          .order-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }

          .order-badges {
            align-self: flex-end;
          }
        }
      `}</style>
    </>
  )
}

