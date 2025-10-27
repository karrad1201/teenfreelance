'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'

interface UserProfile {
  id: number
  name: string
  nickname: string
  email: string
  phone: string
  role: 'customer' | 'executor'
  specification: string
  description: string
  customer_rating: number
  executor_rating: number
  completed_orders: number
  balance: number
  tf_balance: number
  registration_date: string
  is_support: boolean
}

interface Order {
  id: number
  title: string
  status: 'active' | 'in_progress' | 'completed' | 'cancelled'
  price: number
  deadline: string
  customer_name?: string
  executor_name?: string
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [activeOrders, setActiveOrders] = useState<Order[]>([])
  const [completedOrders, setCompletedOrders] = useState<Order[]>([])
  const [activeTab, setActiveTab] = useState<'info' | 'orders' | 'portfolio' | 'settings'>('info')
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState<Partial<UserProfile>>({})
  const router = useRouter()

  // Загрузка данных пользователя из localStorage
  useEffect(() => {
    const loadUserData = () => {
      try {
        const savedUser = localStorage.getItem('currentUser')
        if (savedUser) {
          const userData = JSON.parse(savedUser)
          setUser(userData)
          setEditForm(userData)
          
          // Генерируем тестовые заказы
          generateTestOrders(userData.role)
        } else {
          // Если пользователь не авторизован, редирект на логин
          router.push('/login')
        }
      } catch (error) {
        console.error('Error loading user data:', error)
        router.push('/login')
      }
    }

    loadUserData()
  }, [router])

  // Генерация тестовых заказов
  const generateTestOrders = (role: string) => {
    const activeOrdersData: Order[] = [
      {
        id: 1,
        title: 'Разработка лендинга',
        status: role === 'executor' ? 'in_progress' : 'active',
        price: 5000,
        deadline: '2024-12-25',
        customer_name: 'Иван Петров',
        executor_name: role === 'executor' ? 'Вы' : 'Алексей Сидоров'
      },
      {
        id: 2,
        title: 'Дизайн логотипа',
        status: 'active',
        price: 3000,
        deadline: '2024-12-20',
        customer_name: role === 'customer' ? 'Вы' : 'Мария Иванова'
      }
    ]

    const completedOrdersData: Order[] = [
      {
        id: 3,
        title: 'Написание статьи',
        status: 'completed',
        price: 2000,
        deadline: '2024-12-10',
        customer_name: 'Петр Сергеев',
        executor_name: role === 'executor' ? 'Вы' : 'Ольга Ковалева'
      },
      {
        id: 4,
        title: 'Верстка сайта',
        status: 'completed',
        price: 4000,
        deadline: '2024-12-05',
        customer_name: role === 'customer' ? 'Вы' : 'Дмитрий Волков'
      }
    ]

    setActiveOrders(activeOrdersData)
    setCompletedOrders(completedOrdersData)
  }

  const handleSaveProfile = () => {
    if (user && editForm) {
      const updatedUser = { ...user, ...editForm }
      setUser(updatedUser)
      localStorage.setItem('currentUser', JSON.stringify(updatedUser))
      setIsEditing(false)
    }
  }

  const handleCancelEdit = () => {
    setEditForm(user || {})
    setIsEditing(false)
  }

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setEditForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const getStatusBadge = (status: Order['status']) => {
    const statusConfig = {
      active: { text: 'Активный', color: '#1ed760' },
      in_progress: { text: 'В работе', color: '#ffa500' },
      completed: { text: 'Завершен', color: '#666' },
      cancelled: { text: 'Отменен', color: '#ff4444' }
    }
    
    const config = statusConfig[status]
    return (
      <span 
        className="status-badge" 
        style={{ backgroundColor: config.color }}
      >
        {config.text}
      </span>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU')
  }

  if (!user) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Загрузка профиля...</p>
      </div>
    )
  }

  return (
    <>
      <Header />
      
      <main className="profile-container">
        <div className="profile-header">
          <div className="container">
            <div className="profile-avatar">
              <div className="avatar-placeholder">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="profile-basic-info">
                <h1>{user.name}</h1>
                <p className="username">@{user.nickname}</p>
                {user.is_support && <span className="support-badge">Поддержка ✅</span>}
              </div>
            </div>
            
            <div className="profile-stats">
              <div className="stat-card">
                <div className="stat-value">{user.customer_rating}</div>
                <div className="stat-label">Рейтинг заказчика</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{user.executor_rating}</div>
                <div className="stat-label">Рейтинг исполнителя</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{user.completed_orders}</div>
                <div className="stat-label">Завершено заказов</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{formatDate(user.registration_date)}</div>
                <div className="stat-label">С нами с</div>
              </div>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="profile-content">
            <div className="profile-sidebar">
              <div className="balance-card">
                <h3>Баланс</h3>
                <div className="balance-item">
                  <span className="balance-amount">{user.tf_balance}</span>
                  <span className="balance-currency">TF</span>
                </div>
                <div className="balance-item">
                  <span className="balance-amount">{user.balance.toLocaleString('ru-RU')}</span>
                  <span className="balance-currency">₽</span>
                </div>
                <button className="balance-button">
                  Пополнить баланс
                </button>
              </div>

              <nav className="profile-nav">
                <button 
                  className={`nav-item ${activeTab === 'info' ? 'active' : ''}`}
                  onClick={() => setActiveTab('info')}
                >
                  📊 Основная информация
                </button>
                <button 
                  className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
                  onClick={() => setActiveTab('orders')}
                >
                  📋 Мои заказы
                </button>
                {user.role === 'executor' && (
                  <button 
                    className={`nav-item ${activeTab === 'portfolio' ? 'active' : ''}`}
                    onClick={() => setActiveTab('portfolio')}
                  >
                    🎨 Портфолио
                  </button>
                )}
                <button 
                  className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
                  onClick={() => setActiveTab('settings')}
                >
                  ⚙️ Настройки
                </button>
              </nav>
            </div>

            <div className="profile-main">
              {activeTab === 'info' && (
                <div className="tab-content">
                  <div className="tab-header">
                    <h2>Основная информация</h2>
                    {!isEditing ? (
                      <button 
                        className="edit-button"
                        onClick={() => setIsEditing(true)}
                      >
                        Редактировать
                      </button>
                    ) : (
                      <div className="edit-actions">
                        <button 
                          className="save-button"
                          onClick={handleSaveProfile}
                        >
                          Сохранить
                        </button>
                        <button 
                          className="cancel-button"
                          onClick={handleCancelEdit}
                        >
                          Отмена
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="info-grid">
                    <div className="info-group">
                      <label>Имя</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={editForm.name || ''}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          className="edit-input"
                        />
                      ) : (
                        <div className="info-value">{user.name}</div>
                      )}
                    </div>

                    <div className="info-group">
                      <label>Имя пользователя</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={editForm.nickname || ''}
                          onChange={(e) => handleInputChange('nickname', e.target.value)}
                          className="edit-input"
                        />
                      ) : (
                        <div className="info-value">@{user.nickname}</div>
                      )}
                    </div>

                    <div className="info-group">
                      <label>Email</label>
                      {isEditing ? (
                        <input
                          type="email"
                          value={editForm.email || ''}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="edit-input"
                        />
                      ) : (
                        <div className="info-value">{user.email}</div>
                      )}
                    </div>

                    <div className="info-group">
                      <label>Телефон</label>
                      {isEditing ? (
                        <input
                          type="tel"
                          value={editForm.phone || ''}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="edit-input"
                        />
                      ) : (
                        <div className="info-value">{user.phone || 'Не указан'}</div>
                      )}
                    </div>

                    <div className="info-group">
                      <label>Роль</label>
                      <div className="info-value role-badge">
                        {user.role === 'executor' ? '👨‍💻 Исполнитель' : '👤 Заказчик'}
                      </div>
                    </div>

                    {user.role === 'executor' && (
                      <>
                        <div className="info-group">
                          <label>Специализация</label>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editForm.specification || ''}
                              onChange={(e) => handleInputChange('specification', e.target.value)}
                              className="edit-input"
                              placeholder="Веб-разработчик, Дизайнер..."
                            />
                          ) : (
                            <div className="info-value">{user.specification || 'Не указана'}</div>
                          )}
                        </div>

                        <div className="info-group full-width">
                          <label>О себе</label>
                          {isEditing ? (
                            <textarea
                              value={editForm.description || ''}
                              onChange={(e) => handleInputChange('description', e.target.value)}
                              className="edit-textarea"
                              placeholder="Расскажите о своих навыках и опыте..."
                              rows={4}
                            />
                          ) : (
                            <div className="info-value description-text">
                              {user.description || 'Информация о себе не добавлена'}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="tab-content">
                  <h2>Мои заказы</h2>
                  
                  <div className="orders-section">
                    <h3>Активные заказы</h3>
                    {activeOrders.length > 0 ? (
                      <div className="orders-list">
                        {activeOrders.map(order => (
                          <div key={order.id} className="order-card">
                            <div className="order-header">
                              <h4>{order.title}</h4>
                              {getStatusBadge(order.status)}
                            </div>
                            <div className="order-details">
                              <div className="order-price">{order.price.toLocaleString('ru-RU')} ₽</div>
                              <div className="order-deadline">До: {formatDate(order.deadline)}</div>
                            </div>
                            <div className="order-party">
                              {user.role === 'executor' ? (
                                <span>Заказчик: {order.customer_name}</span>
                              ) : (
                                <span>Исполнитель: {order.executor_name}</span>
                              )}
                            </div>
                            <div className="order-actions">
                              <button className="order-button primary">Перейти к заказу</button>
                              <button className="order-button secondary">
                                {order.status === 'active' ? 'Откликнуться' : 'Написать'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state">
                        <p>Нет активных заказов</p>
                        <Link href="/orders" className="cta-button">
                          Найти заказы
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="orders-section">
                    <h3>История заказов</h3>
                    {completedOrders.length > 0 ? (
                      <div className="orders-list">
                        {completedOrders.map(order => (
                          <div key={order.id} className="order-card completed">
                            <div className="order-header">
                              <h4>{order.title}</h4>
                              {getStatusBadge(order.status)}
                            </div>
                            <div className="order-details">
                              <div className="order-price">{order.price.toLocaleString('ru-RU')} ₽</div>
                              <div className="order-deadline">Завершен: {formatDate(order.deadline)}</div>
                            </div>
                            <div className="order-party">
                              {user.role === 'executor' ? (
                                <span>Заказчик: {order.customer_name}</span>
                              ) : (
                                <span>Исполнитель: {order.executor_name}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state">
                        <p>Нет завершенных заказов</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'portfolio' && user.role === 'executor' && (
                <div className="tab-content">
                  <div className="tab-header">
                    <h2>Мое портфолио</h2>
                    <button className="edit-button">
                      Добавить работу
                    </button>
                  </div>
                  
                  <div className="portfolio-grid">
                    <div className="portfolio-item">
                      <div className="portfolio-image">
                        <div className="image-placeholder">🖼️</div>
                      </div>
                      <div className="portfolio-info">
                        <h4>Лендинг для кофейни</h4>
                        <p>Современный адаптивный лендинг с интеграцией онлайн-заказа</p>
                        <div className="portfolio-meta">
                          <span className="portfolio-price">5 000 ₽</span>
                          <span className="portfolio-date">Декабрь 2024</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="portfolio-item">
                      <div className="portfolio-image">
                        <div className="image-placeholder">🎨</div>
                      </div>
                      <div className="portfolio-info">
                        <h4>Брендбук стартапа</h4>
                        <p>Разработка айдентики и руководства по стилю для IT-компании</p>
                        <div className="portfolio-meta">
                          <span className="portfolio-price">8 000 ₽</span>
                          <span className="portfolio-date">Ноябрь 2024</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="add-portfolio-item">
                      <div className="add-icon">+</div>
                      <p>Добавить работу в портфолио</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="tab-content">
                  <h2>Настройки аккаунта</h2>
                  
                  <div className="settings-section">
                    <h3>Безопасность</h3>
                    <div className="settings-list">
                      <button className="settings-item">
                        <span>Сменить пароль</span>
                        <span>→</span>
                      </button>
                      <button className="settings-item">
                        <span>Двухфакторная аутентификация</span>
                        <span>Не активно</span>
                      </button>
                    </div>
                  </div>

                  <div className="settings-section">
                    <h3>Уведомления</h3>
                    <div className="settings-list">
                      <div className="settings-item toggle">
                        <span>Email уведомления</span>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                      <div className="settings-item toggle">
                        <span>Уведомления о новых заказах</span>
                        <label className="toggle-switch">
                          <input type="checkbox" defaultChecked />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="settings-section">
                    <h3>Аккаунт</h3>
                    <div className="settings-list">
                      <button className="settings-item danger">
                        <span>Удалить аккаунт</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        .profile-container {
          min-height: 100vh;
          background: #ffffff;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          gap: 1rem;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #1ed760;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .profile-header {
          background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
          color: white;
          padding: 3rem 0;
          border-bottom: 1px solid #333;
        }

        .profile-avatar {
          display: flex;
          align-items: center;
          gap: 2rem;
          margin-bottom: 2rem;
        }

        .avatar-placeholder {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: #1ed760;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          font-weight: bold;
          color: #000000;
        }

        .profile-basic-info h1 {
          font-size: 2.5rem;
          margin: 0 0 0.5rem 0;
          color: #ffffff;
        }

        .username {
          font-size: 1.2rem;
          color: #cccccc;
          margin: 0 0 1rem 0;
        }

        .support-badge {
          background: #1ed760;
          color: #000000;
          padding: 0.4rem 1rem;
          border-radius: 20px;
          font-size: 0.9rem;
          font-weight: 600;
        }

        .profile-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.1);
          padding: 1.5rem;
          border-radius: 12px;
          text-align: center;
          backdrop-filter: blur(10px);
        }

        .stat-value {
          font-size: 2rem;
          font-weight: bold;
          color: #1ed760;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          color: #cccccc;
          font-size: 0.9rem;
        }

        .profile-content {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 2rem;
          padding: 3rem 0;
        }

        .profile-sidebar {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .balance-card {
          background: #f8f9fa;
          padding: 1.5rem;
          border-radius: 12px;
          border: 1px solid #e0e0e0;
        }

        .balance-card h3 {
          margin: 0 0 1rem 0;
          color: #000000;
          font-size: 1.2rem;
        }

        .balance-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.8rem;
        }

        .balance-amount {
          font-size: 1.3rem;
          font-weight: bold;
          color: #000000;
        }

        .balance-currency {
          color: #1ed760;
          font-weight: 600;
        }

        .balance-button {
          width: 100%;
          padding: 0.8rem;
          background: #000000;
          color: #1ed760;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 1rem;
        }

        .balance-button:hover {
          background: #1ed760;
          color: #000000;
        }

        .profile-nav {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .nav-item {
          padding: 1rem 1.5rem;
          background: none;
          border: none;
          text-align: left;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          color: #666666;
          font-size: 1rem;
        }

        .nav-item:hover {
          background: #f8f9fa;
          color: #000000;
        }

        .nav-item.active {
          background: #1ed760;
          color: #000000;
          font-weight: 600;
        }

        .profile-main {
          background: #ffffff;
          border-radius: 12px;
        }

        .tab-content {
          padding: 2rem;
        }

        .tab-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .tab-header h2 {
          margin: 0;
          color: #000000;
          font-size: 1.8rem;
        }

        .edit-button, .save-button, .cancel-button {
          padding: 0.8rem 1.5rem;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .edit-button {
          background: #1ed760;
          color: #000000;
        }

        .edit-button:hover {
          background: #18b853;
        }

        .save-button {
          background: #1ed760;
          color: #000000;
          margin-right: 0.5rem;
        }

        .cancel-button {
          background: #666666;
          color: #ffffff;
        }

        .edit-actions {
          display: flex;
          gap: 0.5rem;
        }

        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        .info-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .info-group.full-width {
          grid-column: 1 / -1;
        }

        .info-group label {
          font-weight: 600;
          color: #666666;
          font-size: 0.9rem;
        }

        .info-value {
          padding: 0.8rem;
          background: #f8f9fa;
          border-radius: 6px;
          color: #000000;
        }

        .edit-input, .edit-textarea {
          padding: 0.8rem;
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          font-size: 1rem;
          font-family: inherit;
          background: #ffffff;
        }

        .edit-input:focus, .edit-textarea:focus {
          outline: none;
          border-color: #1ed760;
        }

        .edit-textarea {
          resize: vertical;
          min-height: 100px;
        }

        .role-badge {
          background: #1ed760 !important;
          color: #000000 !important;
          font-weight: 600;
          text-align: center;
          width: fit-content;
          padding: 0.5rem 1rem !important;
        }

        .description-text {
          line-height: 1.5;
          white-space: pre-wrap;
        }

        .orders-section {
          margin-bottom: 3rem;
        }

        .orders-section h3 {
          color: #000000;
          margin-bottom: 1.5rem;
          font-size: 1.3rem;
        }

        .orders-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .order-card {
          background: #f8f9fa;
          padding: 1.5rem;
          border-radius: 12px;
          border: 1px solid #e0e0e0;
        }

        .order-card.completed {
          opacity: 0.7;
        }

        .order-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .order-header h4 {
          margin: 0;
          color: #000000;
          font-size: 1.1rem;
        }

        .status-badge {
          padding: 0.3rem 0.8rem;
          border-radius: 20px;
          color: white;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .order-details {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .order-price {
          font-size: 1.2rem;
          font-weight: bold;
          color: #1ed760;
        }

        .order-deadline {
          color: #666666;
        }

        .order-party {
          margin-bottom: 1rem;
          color: #666666;
          font-size: 0.9rem;
        }

        .order-actions {
          display: flex;
          gap: 0.5rem;
        }

        .order-button {
          padding: 0.6rem 1.2rem;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.9rem;
        }

        .order-button.primary {
          background: #1ed760;
          color: #000000;
        }

        .order-button.secondary {
          background: #000000;
          color: #1ed760;
        }

        .empty-state {
          text-align: center;
          padding: 3rem;
          color: #666666;
        }

        .cta-button {
          background: #1ed760;
          color: #000000;
          padding: 0.8rem 1.5rem;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 600;
          display: inline-block;
          margin-top: 1rem;
        }

        .portfolio-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        .portfolio-item {
          background: #f8f9fa;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #e0e0e0;
        }

        .portfolio-image {
          height: 160px;
          background: #e0e0e0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .image-placeholder {
          font-size: 3rem;
          opacity: 0.5;
        }

        .portfolio-info {
          padding: 1.5rem;
        }

        .portfolio-info h4 {
          margin: 0 0 0.5rem 0;
          color: #000000;
        }

        .portfolio-info p {
          color: #666666;
          font-size: 0.9rem;
          line-height: 1.4;
          margin-bottom: 1rem;
        }

        .portfolio-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .portfolio-price {
          font-weight: bold;
          color: #1ed760;
        }

        .portfolio-date {
          color: #666666;
          font-size: 0.8rem;
        }

        .add-portfolio-item {
          background: #f8f9fa;
          border: 2px dashed #e0e0e0;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          min-height: 200px;
          cursor: pointer;
          transition: all 0.3s ease;
          color: #666666;
        }

        .add-portfolio-item:hover {
          border-color: #1ed760;
          color: #1ed760;
        }

        .add-icon {
          font-size: 2rem;
          margin-bottom: 0.5rem;
        }

        .settings-section {
          margin-bottom: 2.5rem;
        }

        .settings-section h3 {
          color: #000000;
          margin-bottom: 1rem;
          font-size: 1.2rem;
        }

        .settings-list {
          background: #f8f9fa;
          border-radius: 12px;
          overflow: hidden;
        }

        .settings-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.2rem 1.5rem;
          background: none;
          border: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
          transition: all 0.3s ease;
          border-bottom: 1px solid #e0e0e0;
          color: #000000;
          font-size: 1rem;
        }

        .settings-item:last-child {
          border-bottom: none;
        }

        .settings-item:hover {
          background: #e9ecef;
        }

        .settings-item.danger {
          color: #ff4444;
        }

        .settings-item.danger:hover {
          background: #ffe6e6;
        }

        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 50px;
          height: 24px;
        }

        .toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .toggle-slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: #ccc;
          transition: .4s;
          border-radius: 24px;
        }

        .toggle-slider:before {
          position: absolute;
          content: "";
          height: 16px;
          width: 16px;
          left: 4px;
          bottom: 4px;
          background-color: white;
          transition: .4s;
          border-radius: 50%;
        }

        input:checked + .toggle-slider {
          background-color: #1ed760;
        }

        input:checked + .toggle-slider:before {
          transform: translateX(26px);
        }

        @media (max-width: 768px) {
          .container {
            padding: 0 1rem;
          }

          .profile-content {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }

          .profile-avatar {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }

          .profile-stats {
            grid-template-columns: repeat(2, 1fr);
          }

          .info-grid {
            grid-template-columns: 1fr;
          }

          .tab-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .portfolio-grid {
            grid-template-columns: 1fr;
          }

          .order-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </>
  )
}