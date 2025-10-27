'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { apiClient } from '@/lib/api'
import { useAuth } from '@/providers/AuthProvider'

export default function CreateOrderPage() {
  const router = useRouter()
  const { isAuthenticated, user } = useAuth()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    deadline: '',
    category: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    if (!isAuthenticated) {
      setError('Необходимо войти в систему для создания заказа')
      setIsSubmitting(false)
      return
    }

    try {
      // Валидация данных
      if (!formData.title || formData.title.length < 1 || formData.title.length > 30) {
        throw new Error('Название должно содержать от 1 до 30 символов')
      }
      if (!formData.description || formData.description.length < 1 || formData.description.length > 250) {
        throw new Error('Описание должно содержать от 1 до 250 символов')
      }
      if (!formData.price || parseInt(formData.price) < 400 || parseInt(formData.price) > 400000) {
        throw new Error('Цена должна быть от 400 до 400000 рублей')
      }
      if (!formData.deadline || parseInt(formData.deadline) < 1 || parseInt(formData.deadline) > 30) {
        throw new Error('Срок должен быть от 1 до 30 дней')
      }
      if (!formData.category || formData.category.length < 1 || formData.category.length > 50) {
        throw new Error('Категория должна содержать от 1 до 50 символов')
      }

      // Создаем заказ через API
      const orderData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: parseInt(formData.price),
        term: parseInt(formData.deadline),
        category: formData.category.trim()
      }
      
      await apiClient.createOrder(orderData)
      
      // Перенаправляем на страницу заказов
      router.push('/orders')
    } catch (err) {
      console.error('Error creating order:', err)
      setError(err instanceof Error ? err.message : 'Ошибка создания заказа')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Header />
      <main className="create-order-page">
        <div className="container">
          <h1>Создать заказ</h1>
          <p className="subtitle">Опишите ваш проект и найдите исполнителя</p>

          <form onSubmit={handleSubmit} className="order-form">
            <div className="form-group">
              <label htmlFor="title">Название заказа</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                maxLength={30}
                required
                disabled={isSubmitting}
                placeholder="Краткое описание вашего заказа"
              />
              <span className="char-count">{formData.title.length}/30</span>
            </div>

            <div className="form-group">
              <label htmlFor="description">Описание</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                maxLength={250}
                required
                disabled={isSubmitting}
                rows={6}
                placeholder="Подробно опишите, что нужно сделать"
              />
              <span className="char-count">{formData.description.length}/250</span>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="price">Бюджет (₽)</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="400"
                  max="400000"
                  required
                  disabled={isSubmitting}
                  placeholder="400"
                />
              </div>

              <div className="form-group">
                <label htmlFor="deadline">Срок (дни)</label>
                <input
                  type="number"
                  id="deadline"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleChange}
                  min="1"
                  max="30"
                  required
                  disabled={isSubmitting}
                  placeholder="7"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="category">Категория</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              >
                <option value="">Выберите категорию</option>
                <option value="web-development">Веб-разработка</option>
                <option value="design">Дизайн</option>
                <option value="copywriting">Копирайтинг</option>
                <option value="programming">Программирование</option>
                <option value="marketing">Маркетинг</option>
                <option value="other">Другое</option>
              </select>
            </div>

            {error && (
              <div className="error-message">
                <p>{error}</p>
              </div>
            )}

            <div className="form-actions">
              <button
                type="button"
                onClick={() => router.back()}
                className="btn-secondary"
                disabled={isSubmitting}
              >
                Отмена
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Создание...' : 'Создать заказ'}
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />

      <style jsx>{`
        .create-order-page {
          min-height: 100vh;
          background: #f8f9fa;
          padding: 4rem 0;
        }

        .container {
          max-width: 800px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        h1 {
          font-size: 3rem;
          color: #000000;
          margin-bottom: 1rem;
          text-align: center;
        }

        .subtitle {
          font-size: 1.2rem;
          color: #666666;
          margin-bottom: 3rem;
          text-align: center;
        }

        .order-form {
          background: #ffffff;
          border-radius: 15px;
          padding: 3rem;
          box-shadow: 0 8px 30px rgba(0,0,0,0.08);
          border: 1px solid #e0e0e0;
        }

        .form-group {
          margin-bottom: 2rem;
          position: relative;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .form-group label {
          display: block;
          font-weight: 600;
          color: #000000;
          margin-bottom: 0.8rem;
          font-size: 1rem;
        }

        .form-group input,
        .form-group textarea,
        .form-group select {
          width: 100%;
          padding: 1rem;
          border: 2px solid #e0e0e0;
          border-radius: 10px;
          font-size: 1rem;
          color: #333;
          transition: all 0.3s ease;
          background: #fdfdfd;
          font-family: inherit;
        }

        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
          outline: none;
          border-color: #1ed760;
          box-shadow: 0 0 0 3px rgba(30, 215, 96, 0.1);
        }

        .form-group textarea {
          resize: vertical;
          min-height: 120px;
        }

        .char-count {
          position: absolute;
          bottom: 0.5rem;
          right: 1rem;
          font-size: 0.8rem;
          color: #888;
          background: #f8f9fa;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
        }

        .error-message {
          background: #f8d7da;
          border: 1px solid #f5c6cb;
          color: #721c24;
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 2rem;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 3rem;
        }

        .btn-primary,
        .btn-secondary {
          padding: 1rem 2rem;
          border: none;
          border-radius: 10px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          min-width: 140px;
        }

        .btn-primary {
          background: #1ed760;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background: #1db954;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(30, 215, 96, 0.3);
        }

        .btn-secondary {
          background: #6c757d;
          color: white;
        }

        .btn-secondary:hover:not(:disabled) {
          background: #5a6268;
          transform: translateY(-2px);
        }

        .btn-primary:disabled,
        .btn-secondary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        @media (max-width: 768px) {
          .container {
            padding: 0 1rem;
          }

          h1 {
            font-size: 2.5rem;
          }

          .order-form {
            padding: 2rem;
          }

          .form-row {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .form-actions {
            flex-direction: column;
          }

          .btn-primary,
          .btn-secondary {
            width: 100%;
          }
        }
      `}</style>
    </>
  )
}