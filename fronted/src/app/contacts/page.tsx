'use client'

import { useState } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

export default function ContactsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Логика отправки формы
    console.log('Form submitted:', formData)
  }

  return (
    <>
      <Header />
      
      <main className="main-content">
        <section className="contacts-section">
          <h1>Свяжитесь с нами</h1>
          
          <div className="contacts-container">
            <div className="contacts-info">
              <div className="contact-item">
                <h3>Адрес</h3>
                <p>г. Москва, ул. Примерная, д. 123</p>
              </div>
              
              <div className="contact-item">
                <h3>Телефон</h3>
                <p>+7 (999) 123-45-67</p>
              </div>
              
              <div className="contact-item">
                <h3>Email</h3>
                <p>info@teenfreelance.ru</p>
              </div>
              
              <div className="contact-item">
                <h3>Режим работы</h3>
                <p>Пн-Пт: 9:00 - 18:00</p>
              </div>
            </div>
            
            <div className="contacts-form">
              <h3>Форма обратной связи</h3>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <input
                    type="text"
                    placeholder="Ваше имя"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <input
                    type="email"
                    placeholder="Ваш email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <textarea
                    placeholder="Ваше сообщение"
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    required
                  />
                </div>
                
                <button type="submit" className="submit-button">
                  Отправить сообщение
                </button>
              </form>
            </div>
          </div>
        </section>

        <section className="map-section">
          <div className="map-placeholder">
            {/* Здесь будет карта */}
            <p>Карта будет отображаться здесь</p>
          </div>
        </section>
      </main>

      <Footer />

      <style jsx>{`
        .main-content {
          min-height: 100vh;
          background: #ffffff;
        }

        .contacts-section {
          padding: 5rem 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .contacts-section h1 {
          text-align: center;
          font-size: 3.2rem;
          margin-bottom: 3rem;
          color: #000000;
          font-weight: 700;
        }

        .contacts-container {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: start;
        }

        .contacts-info {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }

        .contact-item {
          background: #ffffff;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          border: 2px solid #f0f0f0;
          transition: all 0.3s ease;
        }

        .contact-item:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.1);
          border-color: #1ed760;
        }

        .contact-item h3 {
          font-size: 1.4rem;
          margin-bottom: 1rem;
          color: #000000;
          font-weight: 600;
        }

        .contact-item p {
          color: #666666;
          font-size: 1.1rem;
          line-height: 1.5;
        }

        .contacts-form {
          background: #ffffff;
          border-radius: 25px;
          padding: 3rem;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          border: 2px solid #f0f0f0;
        }

        .contacts-form h3 {
          font-size: 1.8rem;
          margin-bottom: 2rem;
          color: #000000;
          font-weight: 600;
          text-align: center;
        }

        .form-group {
          margin-bottom: 2rem;
        }

        .form-group input,
        .form-group textarea {
          width: 100%;
          padding: 1.2rem;
          border: 2px solid #e0e0e0;
          border-radius: 15px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background: #ffffff;
          font-family: inherit;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #1ed760;
          box-shadow: 0 0 0 3px rgba(30, 215, 96, 0.1);
        }

        .form-group textarea {
          resize: none;
          min-height: 150px;
          line-height: 1.5;
        }

        .submit-button {
          width: 100%;
          background: #000000;
          color: #1ed760;
          padding: 1.2rem;
          border-radius: 50px;
          border: 2px solid #000000;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .submit-button:hover {
          background: #1ed760;
          color: #000000;
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(30, 215, 96, 0.3);
        }

        .map-section {
          padding: 3rem 2rem;
          background: #f8f9fa;
        }

        .map-placeholder {
          max-width: 1200px;
          margin: 0 auto;
          background: #ffffff;
          border-radius: 20px;
          padding: 4rem;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          border: 2px solid #f0f0f0;
        }

        .map-placeholder p {
          font-size: 1.2rem;
          color: #666666;
          margin: 0;
        }

        @media (max-width: 768px) {
          .contacts-section {
            padding: 3rem 1.5rem;
          }

          .contacts-section h1 {
            font-size: 2.5rem;
          }

          .contacts-container {
            grid-template-columns: 1fr;
            gap: 3rem;
          }

          .contacts-form {
            padding: 2rem;
            border-radius: 20px;
          }

          .contact-item {
            padding: 1.5rem;
            border-radius: 15px;
          }

          .map-placeholder {
            padding: 3rem 2rem;
            border-radius: 15px;
          }
        }

        @media (max-width: 480px) {
          .contacts-section {
            padding: 2rem 1rem;
          }

          .contacts-section h1 {
            font-size: 2rem;
          }

          .contacts-form {
            padding: 1.5rem;
            border-radius: 15px;
          }

          .contact-item {
            padding: 1.2rem;
            border-radius: 12px;
          }

          .map-placeholder {
            padding: 2rem 1rem;
            border-radius: 12px;
          }
        }
      `}</style>
    </>
  )
}