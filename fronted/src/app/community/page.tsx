"use client"
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'
import { useState } from 'react'

interface NewsItem {
  id: number
  title: string
  excerpt: string
  date: string
  category: string
  author: string
}

interface Article {
  id: number
  title: string
  excerpt: string
  readTime: string
  category: string
}

interface Test {
  id: number
  title: string
  description: string
  questionsCount: number
  completionTime: string
}

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState('news')

  const newsItems: NewsItem[] = [
    {
      id: 1,
      title: 'Новые возможности для фрилансеров',
      excerpt: 'Рассказываем о новых инструментах и функциях платформы, которые помогут вам в работе...',
      date: '15 дек 2024',
      category: 'Обновления',
      author: 'Команда TeenFreelance'
    },
    {
      id: 2,
      title: 'Итоги конкурса дизайнеров',
      excerpt: 'Подводим результаты ежемесячного конкурса среди молодых дизайнеров...',
      date: '12 дек 2024',
      category: 'События',
      author: 'Мария Иванова'
    },
    {
      id: 3,
      title: 'Как правильно общаться с заказчиками',
      excerpt: 'Практические советы по эффективной коммуникации с клиентами...',
      date: '10 дек 2024',
      category: 'Советы',
      author: 'Алексей Петров'
    }
  ]

  const articles: Article[] = [
    {
      id: 1,
      title: 'Основы фриланса для начинающих',
      excerpt: 'Полное руководство по старту карьеры фрилансера с нуля...',
      readTime: '8 мин',
      category: 'Обучение'
    },
    {
      id: 2,
      title: 'Тайм-менеджмент для удаленной работы',
      excerpt: 'Как эффективно организовать свое время при работе из дома...',
      readTime: '6 мин',
      category: 'Продуктивность'
    },
    {
      id: 3,
      title: 'Создание сильного портфолио',
      excerpt: 'Советы по оформлению портфолио, которое привлечет заказчиков...',
      readTime: '10 мин',
      category: 'Карьера'
    }
  ]

  const tests: Test[] = [
    {
      id: 1,
      title: 'Тест на профориентацию',
      description: 'Определите свои сильные стороны и подходящие направления для работы',
      questionsCount: 20,
      completionTime: '15 мин'
    },
    {
      id: 2,
      title: 'Навыки коммуникации',
      description: 'Проверьте свои навыки общения с клиентами и коллегами',
      questionsCount: 15,
      completionTime: '10 мин'
    },
    {
      id: 3,
      title: 'Тест на тайм-менеджмент',
      description: 'Оцените свои навыки управления временем',
      questionsCount: 12,
      completionTime: '8 мин'
    }
  ]

  return (
    <>
      <Header />
      
      <main className="community-page">
        <section className="community-hero">
          <div className="container">
            <h1>Сообщество TeenFreelance</h1>
            <p>Место для общения, обучения и развития вместе с другими фрилансерами</p>
          </div>
        </section>

        <section className="community-content">
          <div className="container">
            <div className="tabs-navigation">
              <button 
                className={`tab-button ${activeTab === 'news' ? 'active' : ''}`}
                onClick={() => setActiveTab('news')}
              >
                📰 Новости
              </button>
              <button 
                className={`tab-button ${activeTab === 'articles' ? 'active' : ''}`}
                onClick={() => setActiveTab('articles')}
              >
                📚 Статьи
              </button>
              <button 
                className={`tab-button ${activeTab === 'tests' ? 'active' : ''}`}
                onClick={() => setActiveTab('tests')}
              >
                🧪 Тесты
              </button>
              <button 
                className={`tab-button ${activeTab === 'career' ? 'active' : ''}`}
                onClick={() => setActiveTab('career')}
              >
                💼 Профориентация
              </button>
            </div>

            <div className="tab-content">
              {activeTab === 'news' && (
                <div className="news-grid">
                  {newsItems.map((news) => (
                    <div key={news.id} className="news-card">
                      <div className="news-category">{news.category}</div>
                      <h3>{news.title}</h3>
                      <p>{news.excerpt}</p>
                      <div className="news-meta">
                        <span>{news.date}</span>
                        <span>•</span>
                        <span>{news.author}</span>
                      </div>
                      <button className="read-more">Читать далее</button>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'articles' && (
                <div className="articles-grid">
                  {articles.map((article) => (
                    <div key={article.id} className="article-card">
                      <div className="article-header">
                        <span className="article-category">{article.category}</span>
                        <span className="read-time">{article.readTime}</span>
                      </div>
                      <h3>{article.title}</h3>
                      <p>{article.excerpt}</p>
                      <button className="read-article">Читать статью</button>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'tests' && (
                <div className="tests-grid">
                  {tests.map((test) => (
                    <div key={test.id} className="test-card">
                      <h3>{test.title}</h3>
                      <p>{test.description}</p>
                      <div className="test-meta">
                        <span>{test.questionsCount} вопросов</span>
                        <span>•</span>
                        <span>{test.completionTime}</span>
                      </div>
                      <button className="start-test">Начать тест</button>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'career' && (
                <div className="career-guide">
                  <div className="career-hero">
                    <h2>Найди свой путь в фрилансе</h2>
                    <p>Поможем определить ваши сильные стороны и выбрать подходящее направление</p>
                  </div>
                  
                  <div className="career-steps">
                    <div className="step">
                      <div className="step-number">1</div>
                      <h3>Профориентационный тест</h3>
                      <p>Пройдите комплексный тест для определения ваших склонностей</p>
                    </div>
                    <div className="step">
                      <div className="step-number">2</div>
                      <h3>Анализ результатов</h3>
                      <p>Получите детальный разбор ваших сильных сторон</p>
                    </div>
                    <div className="step">
                      <div className="step-number">3</div>
                      <h3>Рекомендации</h3>
                      <p>Подберем подходящие направления и курсы для развития</p>
                    </div>
                  </div>

                  <div className="career-cta">
                    <button className="cta-button">Начать профориентацию</button>
                    <p className="cta-note">Бесплатно • 20-25 минут</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <style jsx>{`
        .community-page {
          min-height: 100vh;
          background: #f8f9fa;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        .community-hero {
          background: linear-gradient(135deg, #1ed760 0%, #18b853 100%);
          color: white;
          padding: 4rem 0;
          text-align: center;
        }

        .community-hero h1 {
          font-size: 3rem;
          margin-bottom: 1rem;
          font-weight: 700;
        }

        .community-hero p {
          font-size: 1.2rem;
          opacity: 0.9;
        }

        .community-content {
          padding: 3rem 0;
        }

        .tabs-navigation {
          display: flex;
          gap: 1rem;
          margin-bottom: 3rem;
          border-bottom: 2px solid #eaeaea;
          padding-bottom: 1rem;
        }

        .tab-button {
          background: none;
          border: none;
          padding: 1rem 1.5rem;
          font-size: 1.1rem;
          cursor: pointer;
          border-radius: 8px;
          transition: all 0.3s ease;
          font-weight: 500;
        }

        .tab-button:hover {
          background: #e9ecef;
        }

        .tab-button.active {
          background: #1ed760;
          color: white;
        }

        .news-grid, .articles-grid, .tests-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 2rem;
        }

        .news-card, .article-card, .test-card {
          background: white;
          border-radius: 15px;
          padding: 2rem;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          transition: all 0.3s ease;
          border: 1px solid #f0f0f0;
        }

        .news-card:hover, .article-card:hover, .test-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.12);
        }

        .news-category, .article-category {
          background: #1ed760;
          color: white;
          padding: 0.3rem 0.8rem;
          border-radius: 15px;
          font-size: 0.8rem;
          font-weight: 600;
          display: inline-block;
          margin-bottom: 1rem;
        }

        .article-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .read-time {
          color: #666;
          font-size: 0.9rem;
        }

        .news-card h3, .article-card h3, .test-card h3 {
          font-size: 1.3rem;
          margin-bottom: 1rem;
          color: #333;
          font-weight: 600;
        }

        .news-card p, .article-card p, .test-card p {
          color: #666;
          line-height: 1.5;
          margin-bottom: 1.5rem;
        }

        .news-meta, .test-meta {
          display: flex;
          gap: 0.5rem;
          color: #888;
          font-size: 0.9rem;
          margin-bottom: 1.5rem;
        }

        .read-more, .read-article, .start-test {
          background: #1ed760;
          color: white;
          border: none;
          padding: 0.8rem 1.5rem;
          border-radius: 25px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.3s ease;
        }

        .read-more:hover, .read-article:hover, .start-test:hover {
          background: #18b853;
          transform: translateY(-2px);
        }

        .career-guide {
          text-align: center;
        }

        .career-hero {
          margin-bottom: 3rem;
        }

        .career-hero h2 {
          font-size: 2.5rem;
          margin-bottom: 1rem;
          color: #333;
        }

        .career-hero p {
          font-size: 1.1rem;
          color: #666;
        }

        .career-steps {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .step {
          background: white;
          padding: 2rem;
          border-radius: 15px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }

        .step-number {
          background: #1ed760;
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          margin: 0 auto 1rem;
        }

        .step h3 {
          font-size: 1.2rem;
          margin-bottom: 1rem;
          color: #333;
        }

        .step p {
          color: #666;
          line-height: 1.5;
        }

        .career-cta {
          background: white;
          padding: 3rem;
          border-radius: 15px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }

        .cta-button {
          background: #1ed760;
          color: white;
          border: none;
          padding: 1rem 2.5rem;
          font-size: 1.1rem;
          border-radius: 30px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          margin-bottom: 1rem;
        }

        .cta-button:hover {
          background: #18b853;
          transform: translateY(-2px);
        }

        .cta-note {
          color: #666;
          font-size: 0.9rem;
        }

        @media (max-width: 768px) {
          .community-hero h1 {
            font-size: 2rem;
          }

          .tabs-navigation {
            flex-direction: column;
            gap: 0.5rem;
          }

          .tab-button {
            text-align: center;
          }

          .news-grid, .articles-grid, .tests-grid {
            grid-template-columns: 1fr;
          }

          .career-steps {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  )
}