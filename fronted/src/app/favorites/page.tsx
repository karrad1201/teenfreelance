'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { useAuth } from '@/providers/AuthProvider'
import { useFavorites } from '@/hooks/useFavorites'
import Link from 'next/link'

export default function FavoritesPage() {
  const router = useRouter()
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const { 
    favorites, 
    loading, 
    error, 
    total, 
    page, 
    totalPages, 
    fetchFavorites, 
    removeFromFavorites 
  } = useFavorites()

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, authLoading, router])

  useEffect(() => {
    if (isAuthenticated) {
      fetchFavorites()
    }
  }, [isAuthenticated, fetchFavorites])

  const handleRemoveFavorite = async (orderId: number) => {
    const success = await removeFromFavorites(orderId)
    if (success) {
      // Обновляем список
      fetchFavorites(page)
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

  if (authLoading) {
    return (
      <>
        <Header />
        <main className="favorites-page">
          <div className="container">
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Загрузка...</p>
            </div>
          </div>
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
      
      <main className="favorites-page">
        <div className="container">
          <div className="favorites-header">
            <h1>Избранные заказы</h1>
            <p>Здесь собраны все заказы, которые вы добавили в избранное</p>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Загрузка избранных заказов...</p>
            </div>
          ) : error ? (
            <div className="error-container">
              <h3>Ошибка загрузки</h3>
              <p>{error}</p>
              <button onClick={() => fetchFavorites()} className="retry-button">
                Попробовать снова
              </button>
            </div>
          ) : favorites.length > 0 ? (
            <>
              <div className="favorites-stats">
                <p>Найдено заказов: {total}</p>
              </div>

              <div className="favorites-grid">
                {favorites.map((favorite) => (
                  <div key={favorite.id} className="favorite-card">
                    <div className="favorite-card__header">
                      <div className="favorite-badges">
                        {getStatusBadge(favorite.status)}
                        {getPriorityBadge(favorite.priority)}
                      </div>
                      <button
                        className="remove-favorite-btn"
                        onClick={() => handleRemoveFavorite(favorite.order_id)}
                        title="Удалить из избранного"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                        </svg>
                      </button>
                    </div>

                    <div className="favorite-card__content">
                      <h3>{favorite.title}</h3>
                      <p className="favorite-description">{favorite.description}</p>
                      
                      <div className="favorite-details">
                        <div className="detail-item">
                          <span className="detail-label">Цена:</span>
                          <span className="detail-value">{formatPrice(favorite.price)} ₽</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Срок:</span>
                          <span className="detail-value">{favorite.term} дней</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Категория:</span>
                          <span className="detail-value">{favorite.category_name}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Откликов:</span>
                          <span className="detail-value">{favorite.responses}</span>
                        </div>
                      </div>
                    </div>

                    <div className="favorite-card__footer">
                      <div className="favorite-author">
                        <div className="author-avatar">
                          {favorite.customer_name.charAt(0)}
                        </div>
                        <div className="author-details">
                          <h4>{favorite.customer_name}</h4>
                          <p>@{favorite.customer_nickname}</p>
                        </div>
                      </div>
                      
                      <div className="favorite-actions">
                        <Link 
                          href={`/orders/${favorite.order_id}`}
                          className="view-order-btn"
                        >
                          Посмотреть заказ
                        </Link>
                        <span className="favorited-date">
                          Добавлено: {formatDate(favorite.favorited_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button 
                    onClick={() => fetchFavorites(page - 1)}
                    disabled={page <= 1}
                    className="pagination-btn"
                  >
                    Назад
                  </button>
                  
                  <span className="pagination-info">
                    Страница {page} из {totalPages}
                  </span>
                  
                  <button 
                    onClick={() => fetchFavorites(page + 1)}
                    disabled={page >= totalPages}
                    className="pagination-btn"
                  >
                    Вперед
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </div>
              <h3>Нет избранных заказов</h3>
              <p>Добавьте заказы в избранное, чтобы они отображались здесь</p>
              <Link href="/orders" className="cta-button">
                Найти заказы
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />

      <style jsx>{`
        .favorites-page {
          min-height: 100vh;
          background: #f8f9fa;
          padding: 2rem 0;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
        }

        .favorites-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .favorites-header h1 {
          margin: 0 0 0.5rem 0;
          color: #333;
          font-size: 2.5rem;
        }

        .favorites-header p {
          margin: 0;
          color: #666;
          font-size: 1.1rem;
        }

        .favorites-stats {
          margin-bottom: 2rem;
          padding: 1rem;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .favorites-stats p {
          margin: 0;
          color: #666;
          font-weight: 600;
        }

        .favorites-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .favorite-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          overflow: hidden;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .favorite-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.15);
        }

        .favorite-card__header {
          padding: 1rem;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .favorite-badges {
          display: flex;
          gap: 0.5rem;
        }

        .remove-favorite-btn {
          background: #ff6b6b;
          color: white;
          border: none;
          padding: 0.5rem;
          border-radius: 50%;
          cursor: pointer;
          transition: background 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .remove-favorite-btn:hover {
          background: #ff5252;
        }

        .remove-favorite-btn svg {
          fill: currentColor;
        }

        .favorite-card__content {
          padding: 1.5rem;
        }

        .favorite-card__content h3 {
          margin: 0 0 1rem 0;
          color: #333;
          font-size: 1.3rem;
          line-height: 1.3;
        }

        .favorite-description {
          color: #666;
          line-height: 1.5;
          margin: 0 0 1.5rem 0;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .favorite-details {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.75rem;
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

        .favorite-card__footer {
          padding: 1.5rem;
          border-top: 1px solid #e0e0e0;
          background: #f8f9fa;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .favorite-author {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .author-avatar {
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

        .author-details h4 {
          margin: 0;
          color: #333;
          font-size: 1rem;
        }

        .author-details p {
          margin: 0;
          color: #666;
          font-size: 0.9rem;
        }

        .favorite-actions {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.5rem;
        }

        .view-order-btn {
          background: #1ed760;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          text-decoration: none;
          font-weight: 600;
          transition: background 0.3s ease;
        }

        .view-order-btn:hover {
          background: #18b853;
        }

        .favorited-date {
          font-size: 0.8rem;
          color: #999;
        }

        .pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 1rem;
          margin-top: 2rem;
        }

        .pagination-btn {
          background: #1ed760;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: background 0.3s ease;
        }

        .pagination-btn:hover:not(:disabled) {
          background: #18b853;
        }

        .pagination-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination-info {
          color: #666;
          font-weight: 600;
        }

        .status-badge, .priority-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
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
        .error-container,
        .empty-state {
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

        .retry-button,
        .cta-button {
          background: #1ed760;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          cursor: pointer;
          margin-top: 1rem;
          text-decoration: none;
          display: inline-block;
        }

        .retry-button:hover,
        .cta-button:hover {
          background: #18b853;
        }

        .empty-icon {
          color: #ccc;
          margin-bottom: 1rem;
        }

        .empty-state h3 {
          margin: 0 0 0.5rem 0;
          color: #333;
        }

        .empty-state p {
          margin: 0;
          color: #666;
        }

        @media (max-width: 768px) {
          .favorites-grid {
            grid-template-columns: 1fr;
          }

          .favorite-details {
            grid-template-columns: 1fr;
          }

          .favorite-card__footer {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }

          .favorite-actions {
            align-items: flex-start;
          }
        }
      `}</style>
    </>
  )
}
