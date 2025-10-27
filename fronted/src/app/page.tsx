"use client"
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'
import { useState, useEffect } from 'react'

interface Category {
  id: number
  name: string
}

interface Order {
  id: number
  name: string
  description: string
  price: number
  term: number
}

export default function HomePage() {
  const categories: Category[] = [
    { id: 1, name: 'Дизайн' },
    { id: 2, name: 'Копирайтинг' },
    { id: 3, name: 'Программирование' },
    { id: 4, name: 'Соц. сети и маркетинг' },
    { id: 5, name: 'Аудио и видео съёмка' },
    { id: 6, name: 'Фотографии' },
    { id: 7, name: 'Помощь по бизнесу' }
  ]

  const newOrders: Order[] = [
    { id: 1, name: 'Лендинг для стартапа', description: 'Нужен современный лендинг с адаптивным дизайном и интеграцией с CRM системой', price: 5000, term: 5 },
    { id: 2, name: 'Логотип компании', description: 'Создание уникального логотипа в современном стиле с руководством по бренду', price: 3000, term: 3 },
    { id: 3, name: 'Текст для сайта', description: 'Написание продающих текстов для главной страницы и услуг компании', price: 2000, term: 2 }
  ]

  const [currentOrder, setCurrentOrder] = useState(0)
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)

  const nextOrder = () => {
    setCurrentOrder((prev) => (prev === newOrders.length - 1 ? 0 : prev + 1))
  }

  const prevOrder = () => {
    setCurrentOrder((prev) => (prev === 0 ? newOrders.length - 1 : prev - 1))
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 50) {
      nextOrder()
    }
    if (touchStart - touchEnd < -50) {
      prevOrder()
    }
  }

  // Автопереключение каждые 5 секунд
  useEffect(() => {
    const timer = setInterval(nextOrder, 5000)
    return () => clearInterval(timer)
  }, [])

  // Эмодзи для категорий
  const getCategoryEmoji = (categoryName: string) => {
    const emojis: { [key: string]: string } = {
      'Дизайн': '🎨',
      'Копирайтинг': '✏️',
      'Программирование': '💻',
      'Соц сети и маркетинг': '📱',
      'Аудио и видео съёмка': '🎥',
      'Фотографии': '📷',
      'Помощь по бизнесу': '💡'
    }
    return emojis[categoryName] || '⭐'
  }

  return (
    <>
      <Header />
      
      <main className="main-content">
        <section className="hero">
          <div className="hero-content">
            <h1>Фриланс платформа для школьников и студентов</h1>
            <p>Начни свою профессиональную карьеру уже сегодня!</p>
            <Link href="/register" className="cta-button">
              Присоединиться
            </Link>
          </div>
        </section>

        <section className="categories">
          <div className="container">
            <h2>Категории услуг</h2>
            <p className="section-subtitle">Выбери направление по душе и начни зарабатывать</p>
            <div className="categories-grid">
              {categories.map((category, index) => (
                <div 
                  key={category.id} 
                  className={`category-card ${index === 6 ? 'center-card' : ''}`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="card-emoji">
                    {getCategoryEmoji(category.name)}
                  </div>
                  <h3>{category.name}</h3>
                  <p>{(index + 1) * 12} активных заказов</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="popular-orders">
          <div className="container">
            <h2>Популярные заказы</h2>
            <p className="section-subtitle">Самые интересные проекты ждут своих исполнителей</p>
            
            <div 
              className="orders-carousel"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <button className="carousel-button prev" onClick={prevOrder}>
                ‹
              </button>
              
              <div className="carousel-container">
                {newOrders.map((order, index) => (
                  <div
                    key={order.id}
                    className={`order-card ${
                      index === currentOrder
                        ? 'active'
                        : index === (currentOrder - 1 + newOrders.length) % newOrders.length
                        ? 'prev'
                        : index === (currentOrder + 1) % newOrders.length
                        ? 'next'
                        : 'hidden'
                    }`}
                  >
                    <span className="badge new">Новый</span>
                    <h3>{order.name}</h3>
                    <p>{order.description}</p>
                    <div className="order-details">
                      <div className="price">{order.price.toLocaleString('ru-RU')} ₽</div>
                      <div className="term">Срок: {order.term} дней</div>
                    </div>
                    <Link href={`/orders/${order.id}`} className="auth-button">
                      Откликнуться
                    </Link>
                  </div>
                ))}
              </div>

              <button className="carousel-button next" onClick={nextOrder}>
                ›
              </button>
            </div>

            <div className="carousel-dots">
              {newOrders.map((_, index) => (
                <button
                  key={index}
                  className={`dot ${index === currentOrder ? 'active' : ''}`}
                  onClick={() => setCurrentOrder(index)}
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <style jsx>{`
        .main-content {
          min-height: 100vh;
          background: #ffffff;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        .hero {
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          color: #000000;
          padding: 5rem 2rem;
          text-align: center;
          border-radius: 30px;
          margin: 1rem;
          border: 1px solid #e0e0e0;
        }

        .hero-content {
          max-width: 600px;
          margin: 0 auto;
        }

        .hero h1 {
          font-size: 3.2rem;
          margin-bottom: 1.5rem;
          font-weight: 700;
          line-height: 1.2;
          color: #000000;
        }

        .hero p {
          font-size: 1.3rem;
          margin-bottom: 2.5rem;
          opacity: 0.8;
          line-height: 1.5;
          color: #666666;
        }

        .cta-button {
          background: #1ed760;
          color: #000000;
          padding: 1.2rem 3rem;
          border-radius: 50px;
          text-decoration: none;
          font-weight: 700;
          font-size: 1.1rem;
          transition: all 0.3s ease;
          display: inline-block;
          border: 2px solid #1ed760;
        }

        .cta-button:hover {
          background: #000000;
          color: #1ed760;
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(30, 215, 96, 0.3);
        }

        .categories {
          padding: 5rem 0;
          background: #ffffff;
        }

        .categories h2 {
          text-align: center;
          font-size: 2.8rem;
          margin-bottom: 1rem;
          color: #000000;
          font-weight: 700;
        }

        .section-subtitle {
          text-align: center;
          font-size: 1.2rem;
          color: #666666;
          margin-bottom: 3rem;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .categories-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 2.5rem;
        }

        .category-card {
          background: #ffffff;
          border-radius: 25px;
          padding: 3rem 2rem;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          transition: all 0.4s ease;
          animation: fadeInUp 0.6s ease-out both;
          border: 2px solid #f0f0f0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 320px;
        }

        .category-card.center-card {
          grid-column: 1 / -1;
          justify-self: center;
          max-width: 320px;
        }

        .category-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.1);
          border-color: #1ed760;
        }

        .card-emoji {
          font-size: 4.5rem;
          margin-bottom: 2rem;
          transition: all 0.3s ease;
          display: block;
          line-height: 1;
          filter: grayscale(30%) brightness(90%);
          opacity: 0.8;
        }

        .category-card:hover .card-emoji {
          transform: scale(1.1);
          filter: grayscale(0%) brightness(100%);
          opacity: 1;
        }

        .category-card h3 {
          font-size: 1.6rem;
          margin-bottom: 1rem;
          color: #000000;
          font-weight: 600;
        }

        .category-card p {
          color: #666666;
          margin-bottom: 2rem;
          font-size: 1rem;
          font-weight: 500;
        }

        .card-button {
          background: #000000;
          color: #1ed760;
          padding: 1rem 2.5rem;
          border-radius: 50px;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.3s ease;
          display: inline-block;
          font-size: 1rem;
          margin-top: auto;
          border: 2px solid #000000;
        }

        .card-button:hover {
          background: #1ed760;
          color: #000000;
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(30, 215, 96, 0.3);
        }

        .popular-orders {
          padding: 5rem 0;
          background: #f8f9fa;
        }

        .popular-orders h2 {
          text-align: center;
          font-size: 2.8rem;
          margin-bottom: 1rem;
          color: #000000;
          font-weight: 700;
        }

        .orders-carousel {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          max-width: 1000px;
          margin: 0 auto;
          padding: 0 4rem;
        }

        .carousel-container {
          position: relative;
          width: 100%;
          height: 450px;
          display: flex;
          align-items: center;
          justify-content: center;
          perspective: 1200px;
        }

        .order-card {
          position: absolute;
          background: #ffffff;
          border-radius: 25px;
          padding: 2.5rem;
          box-shadow: 0 8px 25px rgba(0,0,0,0.08);
          transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
          transform-style: preserve-3d;
          width: 380px;
          max-width: 90%;
          opacity: 0;
          z-index: 1;
          border: 2px solid #f8f9fa;
        }

        .order-card.active {
          transform: translateX(0) scale(1) rotateY(0);
          opacity: 1;
          z-index: 3;
          box-shadow: 0 15px 40px rgba(0,0,0,0.12);
          border-color: #1ed760;
        }

        .order-card.prev {
          transform: translateX(-80%) scale(0.85) rotateY(8deg);
          opacity: 0.5;
          z-index: 2;
          filter: blur(2px);
        }

        .order-card.next {
          transform: translateX(80%) scale(0.85) rotateY(-8deg);
          opacity: 0.5;
          z-index: 2;
          filter: blur(2px);
        }

        .order-card.hidden {
          transform: translateX(0) scale(0.7);
          opacity: 0;
          z-index: 0;
        }

        .carousel-button {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: #ffffff;
          border: 2px solid #e0e0e0;
          border-radius: 50%;
          width: 60px;
          height: 60px;
          font-size: 1.8rem;
          font-weight: bold;
          cursor: pointer;
          z-index: 4;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(0,0,0,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .carousel-button.prev {
          left: 0;
        }

        .carousel-button.next {
          right: 0;
        }

        .carousel-button:hover {
          background: #1ed760;
          color: #ffffff;
          border-color: #1ed760;
          transform: translateY(-50%) scale(1.1);
        }

        .carousel-dots {
          display: flex;
          justify-content: center;
          margin-top: 3rem;
          gap: 0.8rem;
        }

        .dot {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          border: none;
          background: #e0e0e0;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .dot.active {
          background: #1ed760;
          transform: scale(1.3);
        }

        .badge.new {
          background: #1ed760;
          color: #000000;
          padding: 0.5rem 1.2rem;
          border-radius: 20px;
          font-size: 0.9rem;
          font-weight: 600;
          margin-bottom: 1.5rem;
          display: inline-block;
        }

        .order-card h3 {
          font-size: 1.5rem;
          margin-bottom: 1rem;
          color: #000000;
          font-weight: 600;
        }

        .order-card p {
          color: #666666;
          line-height: 1.6;
          margin-bottom: 2rem;
        }

        .order-details {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-top: 1.5rem;
          border-top: 2px solid #f0f0f0;
        }

        .price {
          font-size: 1.8rem;
          font-weight: 700;
          color: #1ed760;
        }

        .term {
          color: #666666;
          font-weight: 500;
        }

        .auth-button {
          background: #000000;
          color: #1ed760;
          padding: 1rem 2.5rem;
          border-radius: 50px;
          text-decoration: none;
          font-weight: 600;
          transition: all 0.3s ease;
          display: block;
          text-align: center;
          border: 2px solid #000000;
        }

        .auth-button:hover {
          background: #1ed760;
          color: #000000;
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(30, 215, 96, 0.3);
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 1024px) {
          .category-card.center-card {
            grid-column: span 2;
          }
        }

        @media (max-width: 768px) {
          .hero {
            padding: 4rem 1.5rem;
            border-radius: 20px;
            margin: 0.5rem;
          }

          .hero h1 {
            font-size: 2.5rem;
          }

          .hero p {
            font-size: 1.1rem;
          }

          .categories h2,
          .popular-orders h2 {
            font-size: 2.2rem;
          }

          .categories-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
          
          .category-card.center-card {
            grid-column: 1;
            max-width: 100%;
          }

          .category-card {
            padding: 2.5rem 1.5rem;
            min-height: 280px;
            border-radius: 20px;
          }

          .card-emoji {
            font-size: 4rem;
          }

          .orders-carousel {
            padding: 0 2rem;
          }

          .carousel-button {
            width: 50px;
            height: 50px;
            font-size: 1.5rem;
            border-radius: 50%;
          }

          .order-card {
            width: 320px;
            padding: 2rem;
            border-radius: 20px;
          }

          .order-card.prev {
            transform: translateX(-70%) scale(0.8);
          }

          .order-card.next {
            transform: translateX(70%) scale(0.8);
          }
        }

        @media (max-width: 480px) {
          .hero {
            padding: 3rem 1rem;
            border-radius: 15px;
            margin: 0.5rem;
          }

          .hero h1 {
            font-size: 2rem;
          }

          .categories,
          .popular-orders {
            padding: 3rem 0;
          }

          .card-emoji {
            font-size: 3.5rem;
          }

          .category-card,
          .order-card {
            border-radius: 15px;
          }
        }
      `}</style>
    </>
  )
}