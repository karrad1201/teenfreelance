"use client"
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'

interface User {
  nickname: string
  name: string
  photo?: string
  executor_rating: number
  description?: string
  category: string
  completed_orders: number
  registration_date: string
}

export default function PortfolioPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('rating')

  // Примерные данные исполнителей
  const users: User[] = [
    {
      nickname: 'design_pro',
      name: 'Анна Иванова',
      executor_rating: 4.8,
      description: 'Специализируюсь на создании современных логотипов и брендбуков. Работаю в Figma и Adobe Illustrator.',
      category: 'design',
      completed_orders: 47,
      registration_date: '2024-01-15'
    },
    {
      nickname: 'code_master_with_very_long_nickname',
      name: 'Максим Петров',
      executor_rating: 4.9,
      description: 'Full-stack разработчик. Создаю веб-приложения на React, Next.js и Node.js.',
      category: 'development',
      completed_orders: 32,
      registration_date: '2024-02-10'
    },
    {
      nickname: 'content_creator',
      name: 'Елена Смирнова',
      executor_rating: 4.7,
      description: 'Копирайтер и контент-маркетолог. Пишу продающие тексты и веду соцсети.',
      category: 'writing',
      completed_orders: 28,
      registration_date: '2024-01-20'
    },
    {
      nickname: 'video_wizard',
      name: 'Дмитрий Козлов',
      executor_rating: 4.6,
      description: 'Видеомонтаж и создание контента для YouTube и социальных сетей.',
      category: 'video',
      completed_orders: 19,
      registration_date: '2024-03-05'
    },
    {
      nickname: 'photo_art',
      name: 'Ольга Новикова',
      executor_rating: 4.8,
      description: 'Фотограф и ретушер. Специализация: портретная и предметная съемка.',
      category: 'photo',
      completed_orders: 24,
      registration_date: '2024-02-28'
    },
    {
      nickname: 'smm_expert',
      name: 'Артем Волков',
      executor_rating: 4.5,
      description: 'SMM специалист. Разрабатываю стратегии продвижения в социальных сетях.',
      category: 'marketing',
      completed_orders: 35,
      registration_date: '2024-01-08'
    }
  ]

  // Фильтрация и сортировка
  const filteredUsers = users
    .filter(user => selectedCategory === 'all' || user.category === selectedCategory)
    .sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.executor_rating - a.executor_rating
        case 'orders':
          return b.completed_orders - a.completed_orders
        case 'date':
          return new Date(b.registration_date).getTime() - new Date(a.registration_date).getTime()
        default:
          return 0
      }
    })

  const getCategoryName = (category: string) => {
    const categories: { [key: string]: string } = {
      design: 'Дизайн',
      development: 'Программирование',
      writing: 'Копирайтинг',
      marketing: 'Маркетинг',
      video: 'Видео',
      photo: 'Фотографии',
      business: 'Бизнес'
    }
    return categories[category] || category
  }

  // Функция для обрезки длинного ника
  const formatNickname = (nickname: string) => {
    if (nickname.length > 15) {
      return nickname.substring(0, 15) + '...'
    }
    return nickname
  }

  return (
    <>
      <Header />
      
      <main className="portfolio-page">
        <div className="container">
          <section className="portfolio-header">
            <h1>Портфолио исполнителей</h1>
            <p className="portfolio-subtitle">Найдите талантливых исполнителей для вашего проекта</p>
            
            <div className="portfolio-filters">
              <div className="filter-group">
                <label htmlFor="category">Категория</label>
                <select 
                  id="category"
                  value={selectedCategory} 
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="all">Все категории</option>
                  <option value="design">Дизайн</option>
                  <option value="development">Программирование</option>
                  <option value="writing">Копирайтинг</option>
                  <option value="marketing">Маркетинг</option>
                  <option value="video">Видео</option>
                  <option value="photo">Фотографии</option>
                  <option value="business">Бизнес</option>
                </select>
              </div>
              
              <div className="filter-group">
                <label htmlFor="sort">Сортировка</label>
                <select 
                  id="sort"
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="rating">По рейтингу</option>
                  <option value="orders">По количеству работ</option>
                  <option value="date">По дате регистрации</option>
                </select>
              </div>
            </div>
          </section>

          <section className="portfolio-stats">
            <div className="stat-card">
              <span className="stat-number">{filteredUsers.length}</span>
              <span className="stat-label">исполнителей</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{users.reduce((sum, user) => sum + user.completed_orders, 0)}</span>
              <span className="stat-label">выполненных заказов</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{Math.max(...users.map(u => u.executor_rating))}</span>
              <span className="stat-label">максимальный рейтинг</span>
            </div>
          </section>

          <section className="portfolio-grid">
            {filteredUsers.length > 0 ? (
              <div className="users-grid">
                {filteredUsers.map((user) => (
                  <div key={user.nickname} className="user-card">
                    <div className="user-card-content">
                      <div className="user-header">
                        <div className="user-avatar">
                          {user.photo ? (
                            <Image 
                              src={user.photo} 
                              alt="Фото профиля" 
                              width={80}
                              height={80}
                              className="avatar-image"
                            />
                          ) : (
                            <div className="avatar-placeholder">
                              {user.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="user-rating-container">
                          <div className="rating-stars-large">★★★★★</div>
                          <div className="rating-value-large">{user.executor_rating}</div>
                        </div>
                      </div>

                      <div className="user-info">
                        <Link href={`/user/${user.nickname}`} className="user-name">
                          {user.name}
                        </Link>
                        <div className="user-nickname">@{formatNickname(user.nickname)}</div>
                        <div className="user-category">{getCategoryName(user.category)}</div>
                      </div>

                      <p className="user-description">{user.description}</p>

                      <div className="user-stats">
                        <div className="user-stat">
                          <span className="stat-value">{user.completed_orders}</span>
                          <span className="stat-label">заказов</span>
                        </div>
                        <div className="user-stat">
                          <span className="stat-value">{new Date(user.registration_date).toLocaleDateString('ru-RU')}</span>
                          <span className="stat-label">с нами</span>
                        </div>
                      </div>
                    </div>

                    <div className="user-card-footer">
                      <Link 
                        href={`/user/${user.nickname}`} 
                        className="view-profile-btn"
                        style={{
                          display: 'block',
                          background: '#1ed760',
                          color: 'white',
                          textAlign: 'center',
                          padding: '14px 20px',
                          borderRadius: '10px',
                          textDecoration: 'none',
                          fontWeight: '700',
                          fontSize: '16px',
                          border: 'none',
                          cursor: 'pointer',
                          width: '100%',
                          boxShadow: '0 4px 12px rgba(30, 215, 96, 0.3)',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = '#17a850';
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 6px 20px rgba(30, 215, 96, 0.4)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = '#1ed760';
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(30, 215, 96, 0.3)';
                        }}
                      >
                        Смотреть профиль
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-results">
                <h3>Исполнители не найдены</h3>
                <p>Попробуйте изменить параметры фильтрации</p>
                <button 
                  onClick={() => setSelectedCategory('all')}
                  className="view-profile-btn"
                  style={{
                    display: 'block',
                    background: '#1ed760',
                    color: 'white',
                    textAlign: 'center',
                    padding: '14px 20px',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    fontWeight: '700',
                    fontSize: '16px',
                    border: 'none',
                    cursor: 'pointer',
                    width: '100%',
                    maxWidth: '200px',
                    margin: '0 auto',
                    boxShadow: '0 4px 12px rgba(30, 215, 96, 0.3)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = '#17a850';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(30, 215, 96, 0.4)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = '#1ed760';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(30, 215, 96, 0.3)';
                  }}
                >
                  Сбросить фильтры
                </button>
              </div>
            )}
          </section>
          
          <section className="portfolio-footer">
            <div className="cta-card">
              <h3>Не нашли подходящего исполнителя?</h3>
              <p>Оставьте заявку и мы поможем найти лучшего специалиста для вашего проекта</p>
              <Link href="/contacts" className="cta-button">
                Связаться с нами
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        .portfolio-page {
          min-height: calc(100vh - 200px);
          background: #f8f9fa;
          padding: 2rem 0;
          flex: 1;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        .portfolio-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .portfolio-header h1 {
          font-size: 2.5rem;
          color: #333;
          margin-bottom: 1rem;
          font-weight: 700;
        }

        .portfolio-subtitle {
          font-size: 1.1rem;
          color: #666;
          margin-bottom: 2rem;
        }

        .portfolio-filters {
          display: flex;
          gap: 1.5rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .filter-group label {
          font-weight: 600;
          color: #333;
          font-size: 0.9rem;
        }

        .filter-group select {
          padding: 0.75rem 1rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          background: white;
          font-size: 0.9rem;
          min-width: 200px;
          transition: border-color 0.3s ease;
        }

        .filter-group select:focus {
          outline: none;
          border-color: #1ed760;
        }

        .portfolio-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .stat-card {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          text-align: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }

        .stat-number {
          display: block;
          font-size: 2rem;
          font-weight: 700;
          color: #1ed760;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          color: #666;
          font-size: 0.9rem;
        }

        .users-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 2rem;
          margin-bottom: 3rem;
        }

        /* ИСПРАВЛЕНИЕ ВЫСОТЫ КАРТОЧЕК */
        .user-card {
          background: white;
          border-radius: 15px;
          padding: 1.5rem;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          transition: all 0.3s ease;
          border: 1px solid #f0f0f0;
          display: flex;
          flex-direction: column;
          height: 480px; /* Фиксированная высота */
          min-height: 480px;
        }

        .user-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.12);
        }

        .user-card-content {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .user-card-footer {
          margin-top: auto;
          padding-top: 1rem;
        }

        .user-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .user-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          overflow: hidden;
          flex-shrink: 0;
        }

        .avatar-placeholder {
          width: 100%;
          height: 100%;
          background: #1ed760;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          font-weight: 700;
        }

        .avatar-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        /* БОЛЬШИЕ ЗВЕЗДОЧКИ РЕЙТИНГА */
        .user-rating-container {
          text-align: right;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.3rem;
          flex-shrink: 0;
        }

        .rating-stars-large {
          color: #ffd700;
          font-size: 1.6rem;
          letter-spacing: 3px;
          line-height: 1;
        }

        .rating-value-large {
          font-weight: 700;
          color: #1ed760;
          font-size: 1.6rem;
          background: linear-gradient(135deg, #1ed760, #17a850);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .user-info {
          margin-bottom: 1rem;
        }

        .user-name {
          display: block;
          font-size: 1.2rem;
          font-weight: 700;
          color: #333;
          text-decoration: none;
          margin-bottom: 0.5rem;
          line-height: 1.3;
        }

        .user-name:hover {
          color: #1ed760;
        }

        .user-nickname {
          display: block;
          color: #666;
          font-weight: 500;
          font-size: 0.95rem;
          margin-bottom: 0.5rem;
          line-height: 1.3;
        }

        .user-category {
          display: inline-block;
          background: #f0f9ff;
          color: #1e40af;
          padding: 0.4rem 0.8rem;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 500;
          border: 1px solid #dbeafe;
          line-height: 1.3;
        }

        .user-description {
          color: #666;
          line-height: 1.5;
          margin-bottom: 1.5rem;
          font-size: 0.95rem;
          flex: 1;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
        }

        .user-stats {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .user-stat {
          text-align: center;
          flex: 1;
        }

        .stat-value {
          display: block;
          font-weight: 600;
          color: #333;
          font-size: 1.1rem;
        }

        .stat-label {
          font-size: 0.8rem;
          color: #888;
        }

        /* КНОПКА С ВЫСОКИМ ПРИОРИТЕТОМ */
        .view-profile-btn {
          display: block !important;
          background: #1ed760 !important;
          color: white !important;
          text-align: center !important;
          padding: 14px 20px !important;
          border-radius: 10px !important;
          text-decoration: none !important;
          font-weight: 700 !important;
          font-size: 16px !important;
          border: none !important;
          cursor: pointer !important;
          width: 100% !important;
          box-shadow: 0 4px 12px rgba(30, 215, 96, 0.3) !important;
          transition: all 0.3s ease !important;
        }

        .view-profile-btn:hover {
          background: #17a850 !important;
          transform: translateY(-2px) !important;
          box-shadow: 0 6px 20px rgba(30, 215, 96, 0.4) !important;
        }

        .no-results {
          text-align: center;
          padding: 3rem;
          background: white;
          border-radius: 15px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }

        .no-results h3 {
          color: #333;
          margin-bottom: 1rem;
        }

        .no-results p {
          color: #666;
          margin-bottom: 1.5rem;
        }

        .cta-card {
          background: white;
          padding: 3rem;
          border-radius: 15px;
          text-align: center;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }

        .cta-card h3 {
          color: #333;
          margin-bottom: 1rem;
          font-size: 1.5rem;
        }

        .cta-card p {
          color: #666;
          margin-bottom: 2rem;
          font-size: 1.1rem;
        }

        .cta-button {
          background: #000000;
          color: #1ed760;
          border: 2px solid #1ed760;
          padding: 1rem 2rem;
          border-radius: 12px;
          text-decoration: none;
          font-weight: 700;
          transition: all 0.3s ease;
          display: inline-block;
        }

        .cta-button:hover {
          background: #1a1a1a;
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(30, 215, 96, 0.3);
        }

        @media (max-width: 768px) {
          .portfolio-filters {
            flex-direction: column;
            align-items: center;
          }

          .filter-group select {
            min-width: 250px;
          }

          .users-grid {
            grid-template-columns: 1fr;
          }

          .portfolio-stats {
            grid-template-columns: 1fr;
          }

          .user-card {
            height: auto;
            min-height: 450px;
          }
        }
      `}</style>
    </>
  )
}