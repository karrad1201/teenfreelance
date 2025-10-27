'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nickname: '',
    phone: '',
    password: '',
    passwordConfirm: '',
    specification: '',
    description: '',
    role: ''
  })
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.passwordConfirm) {
      setError('Пароли не совпадают')
      return
    }

    if (!agreeTerms) {
      setError('Необходимо принять условия пользовательского соглашения')
      return
    }

    if (!formData.role) {
      setError('Необходимо выбрать роль')
      return
    }

    // Имитация успешной регистрации
    console.log('Registration attempt:', formData)
    router.push('/profile')
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const isExecutor = formData.role === 'executor'

  return (
    <>
      <Header />
      
      <main className="auth-container">
        <div className={`auth-card ${isExecutor ? 'two-columns' : ''}`}>
          <h1>Создать аккаунт</h1>
          
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-content">
              {/* Основная колонка */}
              <div className="main-fields">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Имя *</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      minLength={2}
                      maxLength={15}
                      placeholder="Ваше имя"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="nickname">Имя пользователя</label>
                    <input
                      type="text"
                      id="nickname"
                      name="nickname"
                      value={formData.nickname}
                      onChange={handleChange}
                      required
                      minLength={4}
                      maxLength={10}
                      pattern="^[a-zA-Z0-9_]+$"
                      placeholder="username"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Телефон</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+7 (123) 456-78-90"
                      pattern="^\+?[1-9]\d{1,14}$"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="password">Пароль *</label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="passwordConfirm">Подтверждение *</label>
                    <input
                      type="password"
                      id="passwordConfirm"
                      name="passwordConfirm"
                      value={formData.passwordConfirm}
                      onChange={handleChange}
                      required
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {/* Красивый выбор роли */}
                <div className="form-group role-group">
                  <label className="role-label">Выберите роль *</label>
                  <div className="role-selector">
                    <button
                      type="button"
                      className={`role-option ${formData.role === 'customer' ? 'selected' : ''}`}
                      onClick={() => setFormData({...formData, role: 'customer'})}
                    >
                      <div className="role-icon">👤</div>
                      <div className="role-info">
                        <div className="role-title">Заказчик</div>
                        <div className="role-desc">Ищу исполнителей для проектов</div>
                      </div>
                      <div className="role-check">✓</div>
                    </button>
                    
                    <button
                      type="button"
                      className={`role-option ${formData.role === 'executor' ? 'selected' : ''}`}
                      onClick={() => setFormData({...formData, role: 'executor'})}
                    >
                      <div className="role-icon">⚡</div>
                      <div className="role-info">
                        <div className="role-title">Исполнитель</div>
                        <div className="role-desc">Выполняю проекты и задачи</div>
                      </div>
                      <div className="role-check">✓</div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Колонка исполнителя */}
              {isExecutor && (
                <div className="executor-fields">
                  <div className="executor-section">
                    <h3>Информация исполнителя</h3>
                    <div className="form-group">
                      <label htmlFor="specification">Специализация *</label>
                      <input
                        type="text"
                        id="specification"
                        name="specification"
                        value={formData.specification}
                        onChange={handleChange}
                        required
                        minLength={5}
                        maxLength={100}
                        placeholder="Веб-разработчик, Дизайнер, Маркетолог..."
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="description">
                        О себе 
                        <span className="char-count">{formData.description.length}/500</span>
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={4}
                        maxLength={500}
                        placeholder="Расскажите о своих навыках и опыте..."
                        className="fixed-textarea"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Нижняя часть формы */}
            <div className="form-footer">
              <div className="form-group checkbox">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  required
                />
                <label htmlFor="terms">
                  Я принимаю условия пользовательского соглашения
                </label>
              </div>

              <button type="submit" className="auth-button">
                Зарегистрироваться
              </button>

              <div className="auth-links">
                <span>
                  Уже есть аккаунт? <Link href="/login">Войдите</Link>
                </span>
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        .auth-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: calc(100vh - 200px);
          padding: 2rem;
          background: #f8f9fa;
        }

        .auth-card {
          background: white;
          border-radius: 15px;
          padding: 3rem;
          width: 100%;
          max-width: 600px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          transition: all 0.3s ease;
          box-sizing: border-box;
        }

        .auth-card.two-columns {
          max-width: 900px;
        }

        .auth-card h1 {
          text-align: center;
          margin-bottom: 2.5rem;
          color: #333;
          font-size: 2.2rem;
          font-weight: 700;
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .form-content {
          display: flex;
          gap: 3rem;
          align-items: flex-start;
          width: 100%;
          box-sizing: border-box;
        }

        .main-fields {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          min-width: 0;
        }

        .executor-fields {
          flex: 0 0 320px;
          animation: slideIn 0.3s ease-out;
          min-width: 0;
        }

        .executor-section {
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          border-radius: 15px;
          padding: 2rem;
          box-sizing: border-box;
          height: fit-content;
        }

        .executor-section h3 {
          margin: 0 0 1.5rem 0;
          color: #333;
          font-size: 1.2rem;
          font-weight: 600;
        }

        .form-row {
          display: flex;
          gap: 1.5rem;
          width: 100%;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
          flex: 1;
          min-width: 0;
        }

        .form-group label {
          font-weight: 600;
          color: #333;
          font-size: 0.95rem;
        }

        .form-group input,
        .form-group textarea {
          padding: 1rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 1rem;
          transition: border-color 0.3s;
          font-family: inherit;
          background: white;
          width: 100%;
          box-sizing: border-box;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #1ed760;
        }

        .fixed-textarea {
          resize: none;
          min-height: 120px;
        }

        .char-count {
          font-size: 0.8rem;
          color: #666;
          margin-left: 0.5rem;
          font-weight: normal;
        }

        /* Стили для выбора роли */
        .role-group {
          margin-top: 0.5rem;
        }

        .role-label {
          font-size: 0.95rem;
          color: #333;
          font-weight: 600;
          margin-bottom: 1rem;
          display: block;
        }

        .role-selector {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .role-option {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.25rem;
          border: 2px solid #e9ecef;
          border-radius: 12px;
          background: white;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: left;
          width: 100%;
          box-sizing: border-box;
        }

        .role-option:hover {
          border-color: #1ed760;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .role-option.selected {
          border-color: #1ed760;
          background: #1ed760;
          color: white;
          box-shadow: 0 8px 25px rgba(0,0,0,0.15);
        }

        .role-option.selected .role-info .role-title,
        .role-option.selected .role-info .role-desc {
          color: white;
        }

        .role-icon {
          font-size: 1.5rem;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8f9fa;
          border-radius: 12px;
          flex-shrink: 0;
        }

        .role-option.selected .role-icon {
          background: rgba(255,255,255,0.2);
        }

        .role-info {
          flex: 1;
          min-width: 0;
        }

        .role-title {
          font-weight: 700;
          color: #333;
          margin-bottom: 0.3rem;
          font-size: 1.1rem;
        }

        .role-desc {
          font-size: 0.9rem;
          color: #666;
          line-height: 1.4;
        }

        .role-check {
          color: white;
          font-size: 1.3rem;
          font-weight: bold;
          opacity: 0;
          transition: opacity 0.3s ease;
          flex-shrink: 0;
        }

        .role-option.selected .role-check {
          opacity: 1;
        }

        .form-footer {
          border-top: 1px solid #e9ecef;
          padding-top: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          width: 100%;
        }

        .form-group.checkbox {
          flex-direction: row;
          align-items: center;
          gap: 0.8rem;
          margin: 0;
        }

        .form-group.checkbox input {
          width: auto;
          margin: 0;
          transform: scale(1.2);
        }

        .form-group.checkbox label {
          font-size: 1rem;
          color: #333;
          font-weight: normal;
        }

        .auth-button {
          padding: 1.25rem;
          background: #1ed760;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.3s;
          width: 100%;
        }

        .auth-button:hover {
          background: #18b853;
        }

        .auth-links {
          text-align: center;
          margin-top: 1rem;
        }

        .auth-links a {
          color: #1ed760;
          text-decoration: none;
          font-weight: 600;
        }

        .auth-links a:hover {
          text-decoration: underline;
        }

        .error-message {
          background: #fee;
          color: #c33;
          padding: 1.25rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
          border: 1px solid #fcc;
          font-size: 1rem;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @media (max-width: 1024px) {
          .auth-card.two-columns {
            max-width: 800px;
          }
          
          .form-content {
            gap: 2rem;
          }
          
          .executor-fields {
            flex: 0 0 280px;
          }
        }

        @media (max-width: 768px) {
          .auth-container {
            padding: 1rem;
          }

          .auth-card {
            padding: 2rem;
            max-width: 500px;
          }

          .auth-card.two-columns {
            max-width: 500px;
          }

          .form-content {
            flex-direction: column;
            gap: 2rem;
          }

          .executor-fields {
            flex: none;
            width: 100%;
          }

          .form-row {
            flex-direction: column;
            gap: 1rem;
          }

          .executor-section {
            padding: 1.5rem;
          }
        }

        @media (max-width: 480px) {
          .auth-card {
            padding: 1.5rem;
            margin: 0.5rem;
          }

          .auth-card h1 {
            font-size: 1.8rem;
            margin-bottom: 2rem;
          }

          .role-option {
            padding: 1rem;
          }

          .role-icon {
            width: 40px;
            height: 40px;
            font-size: 1.3rem;
          }
        }
      `}</style>
    </>
  )
}