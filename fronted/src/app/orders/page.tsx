"use client"
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'
import { useState } from 'react'

interface Order {
  id: number
  title: string
  description: string
  price: number
  category: string
  responses: number
  deadline: string
  customer_name: string
  customer_photo?: string
}

export default function OrdersPage() {
  const [sortOpen, setSortOpen] = useState(false)
  const [selectedSort, setSelectedSort] = useState('newest')

  const orders: Order[] = [
    {
      id: 1,
      title: 'Разработка лендинга',
      description: 'Нужен современный лендинг для IT компании с адаптивным дизайном и интеграцией с CRM системой',
      price: 5000,
      category: 'Разработка',
      responses: 3,
      deadline: '5 дней',
      customer_name: 'Иван Петров'
    },
    {
      id: 2,
      title: 'Дизайн логотипа',
      description: 'Создание уникального логотипа для стартапа в современном стиле с руководством по бренду',
      price: 3000,
      category: 'Дизайн',
      responses: 5,
      deadline: '3 дня',
      customer_name: 'Мария Сидорова'
    },
    {
      id: 3,
      title: 'Написание текстов для сайта',
      description: 'Создание продающих текстов для главной страницы и услуг компании',
      price: 2000,
      category: 'Копирайтинг',
      responses: 2,
      deadline: '2 дня',
      customer_name: 'Алексей Комаров'
    },
    {
      id: 4,
      title: 'SMM продвижение',
      description: 'Комплексное ведение социальных сетей компании на протяжении месяца',
      price: 8000,
      category: 'Маркетинг',
      responses: 7,
      deadline: '7 дней',
      customer_name: 'Елена Васнецова'
    }
  ]

  const sortOptions = [
    { value: 'newest', label: 'Сначала новые' },
    { value: 'price_high', label: 'Дорогие заказы' },
    { value: 'price_low', label: 'Дешевые заказы' },
    { value: 'deadline', label: 'Срочные заказы' }
  ]

  const getSortLabel = (value: string) => {
    return sortOptions.find(option => option.value === value)?.label || 'Сначала новые'
  }

  return (
    <>
      <Header />
      
      <main className="orders-page">
        <div className="page-header">
          <div className="container">
            <div className="header-content">
              <h1>Найдите подходящий заказ</h1>
              <button 
                className="create-order-button-main"
                onClick={() => window.location.href = '/orders/create_order'}
                style={{
                  background: 'linear-gradient(135deg, #20ee79 0%, #1ad46b 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '1rem 2rem',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontWeight: '700',
                  transition: 'all 0.3s ease',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                  boxShadow: '0 4px 15px rgba(32, 238, 121, 0.4)',
                  position: 'relative',
                  overflow: 'hidden',
                  gap: '0.5rem',
                  cursor: 'pointer'
                }}
              >
                Разместить заказ
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="content-layout">
            {/* Боковая панель с фильтрами */}
            <aside className="filters-sidebar">
              <div className="filters-header">
                <h3>Фильтры</h3>
                <button className="clear-filters">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18M7 12h10M5 18h14"/>
                  </svg>
                  Сбросить всё
                </button>
              </div>

              <div className="filter-section">
                <h4>Категория</h4>
                <div className="filter-options">
                  <label className="filter-checkbox">
                    <input type="checkbox" defaultChecked />
                    <span>Все категории</span>
                  </label>
                  <label className="filter-checkbox">
                    <input type="checkbox" />
                    <span>Дизайн</span>
                  </label>
                  <label className="filter-checkbox">
                    <input type="checkbox" />
                    <span>Разработка</span>
                  </label>
                  <label className="filter-checkbox">
                    <input type="checkbox" />
                    <span>Копирайтинг</span>
                  </label>
                  <label className="filter-checkbox">
                    <input type="checkbox" />
                    <span>Маркетинг</span>
                  </label>
                  <label className="filter-checkbox">
                    <input type="checkbox" />
                    <span>Фото/Видео</span>
                  </label>
                </div>
              </div>

              <div className="filter-section">
                <h4>Бюджет</h4>
                <div className="price-inputs">
                  <input type="number" placeholder="От" className="price-input" />
                  <span>-</span>
                  <input type="number" placeholder="До" className="price-input" />
                </div>
                <div className="price-range">
                  <input type="range" min="0" max="50000" step="1000" className="range-slider" />
                </div>
              </div>

              <div className="filter-section">
                <h4>Срок выполнения</h4>
                <select className="filter-select">
                  <option value="">Любой срок</option>
                  <option value="1">До 1 дня</option>
                  <option value="3">До 3 дней</option>
                  <option value="7">До 7 дней</option>
                  <option value="14">До 14 дней</option>
                </select>
              </div>

              <button className="apply-filters-btn">
                Применить фильтры
              </button>
            </aside>

            {/* Основной контент с заказами */}
            <div className="orders-content">
              <div className="orders-stats">
                <span>Найдено {orders.length} заказов</span>
                <div className="sort-container">
                  <button 
                    className="sort-trigger"
                    onClick={() => setSortOpen(!sortOpen)}
                  >
                    {getSortLabel(selectedSort)}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="m6 9 6 6 6-6"/>
                    </svg>
                  </button>
                  
                  {sortOpen && (
                    <div className="sort-dropdown">
                      {sortOptions.map((option) => (
                        <button
                          key={option.value}
                          className={`sort-option ${selectedSort === option.value ? 'active' : ''}`}
                          onClick={() => {
                            setSelectedSort(option.value)
                            setSortOpen(false)
                          }}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="orders-grid">
                {orders.map((order) => (
                  <div key={order.id} className="order-card">
                    <div className="order-header">
                      <div className="customer-info">
                        <div className="customer-avatar">
                          {order.customer_photo ? (
                            <img src={order.customer_photo} alt="Avatar" />
                          ) : (
                            order.customer_name.charAt(0)
                          )}
                        </div>
                        <div className="customer-details">
                          <span className="customer-name">{order.customer_name}</span>
                          <span className="order-category">{order.category}</span>
                        </div>
                      </div>
                      <div className="order-price">{order.price.toLocaleString('ru-RU')} ₽</div>
                    </div>

                    <div className="order-body">
                      <h3 className="order-title">{order.title}</h3>
                      <p className="order-description">{order.description}</p>
                    </div>

                    <div className="order-footer">
                      <div className="order-meta">
                        <span className="responses">{order.responses} откликов</span>
                        <span className="deadline">Срок: {order.deadline}</span>
                      </div>
                      <button className="respond-btn">
                        Откликнуться
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        .orders-page {
          min-height: calc(100vh - 200px);
          background: #f8f9fa;
          padding-bottom: 2rem;
          flex: 1;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        .page-header {
          background: white;
          border-bottom: 1px solid #eaeaea;
          padding: 2rem 0;
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .page-header h1 {
          font-size: 2.5rem;
          color: #333;
          margin: 0;
          font-weight: 700;
        }

        .create-order-button-main {
          background: linear-gradient(135deg, #20ee79 0%, #1ad46b 100%) !important;
          color: white !important;
          border: none !important;
          padding: 1rem 2rem !important;
          border-radius: 12px !important;
          text-decoration: none !important;
          font-weight: 700 !important;
          transition: all 0.3s ease !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          font-size: 1rem !important;
          box-shadow: 0 4px 15px rgba(32, 238, 121, 0.4) !important;
          position: relative !important;
          overflow: hidden !important;
          gap: 0.5rem !important;
          cursor: pointer !important;
        }

        .create-order-button-main::before {
          content: '' !important;
          position: absolute !important;
          top: 0 !important;
          left: -100% !important;
          width: 100% !important;
          height: 100% !important;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent) !important;
          transition: left 0.5s !important;
        }

        .create-order-button-main:hover::before {
          left: 100% !important;
        }

        .create-order-button-main:hover {
          transform: translateY(-2px) !important;
          box-shadow: 0 8px 25px rgba(32, 238, 121, 0.5) !important;
          background: linear-gradient(135deg, #1ad46b 0%, #20ee79 100%) !important;
        }

        .create-order-button-main:active {
          transform: translateY(0) !important;
          box-shadow: 0 2px 10px rgba(32, 238, 121, 0.4) !important;
        }

        .content-layout {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 2rem;
          padding: 2rem 0;
        }

        .filters-sidebar {
          background: white;
          border-radius: 15px;
          padding: 1.5rem;
          height: fit-content;
          position: sticky;
          top: 2rem;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }

        .filters-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid #eaeaea;
        }

        .filters-header h3 {
          margin: 0;
          color: #333;
          font-size: 1.2rem;
        }

        .clear-filters {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #f8f9fa;
          color: #666;
          border: 1px solid #eaeaea;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.3s ease;
          font-weight: 500;
        }

        .clear-filters:hover {
          background: #fff;
          color: #333;
          border-color: #20ee79;
          box-shadow: 0 2px 8px rgba(32, 238, 121, 0.1);
          transform: translateY(-1px);
        }

        .clear-filters:active {
          transform: translateY(0);
        }

        .filter-section {
          margin-bottom: 2rem;
        }

        .filter-section h4 {
          margin: 0 0 1rem 0;
          color: #333;
          font-size: 1rem;
        }

        .filter-options {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .filter-checkbox {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          color: #555;
        }

        .filter-checkbox input {
          accent-color: #20ee79;
        }

        .filter-checkbox:hover {
          color: #333;
        }

        .price-inputs {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .price-input {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 0.9rem;
        }

        .price-range {
          margin-top: 0.5rem;
        }

        .range-slider {
          width: 100%;
          accent-color: #20ee79;
        }

        .filter-select {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          background: white;
          font-size: 0.9rem;
        }

        .apply-filters-btn {
          width: 100%;
          background: #20ee79;
          color: white;
          border: none;
          padding: 1rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.3s ease;
          box-shadow: 0 2px 8px rgba(32, 238, 121, 0.3);
        }

        .apply-filters-btn:hover {
          background: #1ad46b;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(32, 238, 121, 0.4);
        }

        .apply-filters-btn:active {
          transform: translateY(0);
        }

        .orders-content {
          min-height: 600px;
        }

        .orders-stats {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          color: #666;
          position: relative;
        }

        .sort-container {
          position: relative;
        }

        .sort-trigger {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: white;
          border: 1px solid #ddd;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.9rem;
          color: #333;
        }

        .sort-trigger:hover {
          border-color: #20ee79;
          box-shadow: 0 2px 8px rgba(32, 238, 121, 0.1);
        }

        .sort-dropdown {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 0.5rem;
          background: white;
          border: 1px solid #eaeaea;
          border-radius: 8px;
          box-shadow: 0 8px 25px rgba(0,0,0,0.15);
          z-index: 10;
          min-width: 200px;
          overflow: hidden;
        }

        .sort-option {
          display: block;
          width: 100%;
          padding: 0.75rem 1rem;
          background: none;
          border: none;
          text-align: left;
          cursor: pointer;
          transition: background-color 0.2s ease;
          color: #333;
          font-size: 0.9rem;
        }

        .sort-option:hover {
          background: #f8f9fa;
        }

        .sort-option.active {
          background: #20ee79;
          color: white;
        }

        .orders-grid {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .order-card {
          background: white;
          border-radius: 15px;
          padding: 1.5rem;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          transition: all 0.3s ease;
          border: 1px solid #f0f0f0;
        }

        .order-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0,0,0,0.12);
        }

        .order-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .customer-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .customer-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #20ee79;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .customer-details {
          display: flex;
          flex-direction: column;
        }

        .customer-name {
          font-weight: 600;
          color: #333;
        }

        .order-category {
          font-size: 0.8rem;
          color: #666;
          background: #f8f9fa;
          padding: 0.2rem 0.5rem;
          border-radius: 12px;
          margin-top: 0.2rem;
        }

        .order-price {
          font-size: 1.5rem;
          font-weight: 700;
          color: #20ee79;
        }

        .order-body {
          margin-bottom: 1.5rem;
        }

        .order-title {
          font-size: 1.3rem;
          margin: 0 0 0.5rem 0;
          color: #333;
          font-weight: 600;
        }

        .order-description {
          color: #666;
          line-height: 1.5;
          margin: 0;
        }

        .order-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .order-meta {
          display: flex;
          gap: 1rem;
          color: #888;
          font-size: 0.9rem;
        }

        .respond-btn {
          background: #20ee79;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 20px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(32, 238, 121, 0.3);
        }

        .respond-btn:hover {
          background: #1ad46b;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(32, 238, 121, 0.4);
        }

        @media (max-width: 768px) {
          .content-layout {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .filters-sidebar {
            position: static;
          }

          .header-content {
            flex-direction: column;
            gap: 1rem;
            text-align: center;
          }

          .page-header h1 {
            font-size: 2rem;
          }

          .orders-stats {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }

          .sort-container {
            width: 100%;
          }

          .sort-trigger {
            width: 100%;
            justify-content: space-between;
          }

          .sort-dropdown {
            right: auto;
            left: 0;
            width: 100%;
          }
        }
      `}</style>
    </>
  )
}