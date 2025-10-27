'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Валидация
    if (!email || !password) {
      setError('Заполните все поля')
      return
    }

    // Имитация успешного входа
    console.log('Login attempt:', { email, password })
    router.push('/profile')
  }

  return (
    <>
      <Header />
      
      <main className="auth-container">
        <div className="auth-card">
          <h1>Вход в аккаунт</h1>
          
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Ваш email"
              />
            </div>

            <div className="form-group">
              <label>Пароль</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Ваш пароль"
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="auth-button">
              Войти
            </button>

            <div className="auth-links">
              <a href="#">Забыли пароль?</a>
              <span>
                Нет аккаунта? <Link href="/register">Зарегистрируйтесь</Link>
              </span>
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
        }
        .auth-card {
          background: white;
          padding: 2rem;
          border-radius: 12px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.1);
          width: 100%;
          max-width: 400px;
        }
        .auth-form {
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
        }
        .form-group input {
          padding: 1rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 1rem;
        }
        .auth-button {
          background: #1ed760;
          color: white;
          padding: 1rem;
          border: none;
          border-radius: 8px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
        }
        .auth-links {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.9rem;
        }
        .error-message {
          color: red;
          text-align: center;
        }
      `}</style>
    </>
  )
}