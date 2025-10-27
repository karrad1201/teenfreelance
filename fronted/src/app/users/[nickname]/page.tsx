"use client"

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { useAuth } from '@/providers/AuthProvider'
import { ApiClient } from '@/lib/api'
import Link from 'next/link'

interface UserProfile {
  id: number
  name: string
  nickname: string
  email?: string
  bio?: string
  skills?: string[]
  rating: number
  completed_orders: number
  created_at: string
  photo?: string
  is_verified: boolean
  portfolio?: {
    id: number
    title: string
    description: string
    image_url: string
    created_at: string
  }[]
  reviews?: {
    id: number
    rating: number
    comment: string
    reviewer_name: string
    reviewer_nickname: string
    created_at: string
  }[]
}

export default function UserProfilePage() {
  const params = useParams()
  const nickname = params.nickname as string
  const { user: currentUser, isAuthenticated } = useAuth()
  
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchUserProfile()
  }, [nickname])

  const fetchUserProfile = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const apiClient = new ApiClient()
      const userData = await apiClient.getPublicProfile(nickname)
      
      // Преобразуем данные от API в формат, ожидаемый компонентом
      const transformedData: UserProfile = {
        id: userData.id,
        name: userData.name,
        nickname: userData.nickname,
        email: userData.email,
        bio: userData.description || userData.specification,
        skills: userData.skills || [],
        rating: userData.customer_rating || userData.executor_rating || 0,
        completed_orders: userData.done_count || 0,
        created_at: userData.created_at,
        photo: userData.photo,
        is_verified: userData.admin_verified || userData.phone_verified || false,
        portfolio: userData.portfolio || [],
        reviews: userData.reviews || []
      }
      
      setProfile(transformedData)
    } catch (err) {
      console.error('Error fetching user profile:', err)
      setError('Пользователь не найден')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const renderStars = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <span key={i} className="star filled">★</span>
      )
    }

    if (hasHalfStar) {
      stars.push(
        <span key="half" className="star half">☆</span>
      )
    }

    const emptyStars = 5 - Math.ceil(rating)
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <span key={`empty-${i}`} className="star empty">☆</span>
      )
    }

    return stars
  }

  if (loading) {
    return (
      <>
        <Header />
        <main className="user-profile-page">
          <div className="container">
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Загрузка профиля...</p>
            </div>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  if (error || !profile) {
    return (
      <>
        <Header />
        <main className="user-profile-page">
          <div className="container">
            <div className="error-container">
              <h1>Пользователь не найден</h1>
              <p>Возможно, пользователь был удален или ссылка неверна.</p>
              <Link href="/" className="back-button">
                Вернуться на главную
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    )
  }

  const isOwnProfile = currentUser?.nickname === profile.nickname

  return (
    <>
      <Header />
      
      <main className="user-profile-page">
        <div className="container">
          <div className="profile-header">
            <div className="profile-avatar">
              {profile.photo ? (
                <img src={profile.photo} alt={profile.name} />
              ) : (
                <span>{profile.name.charAt(0).toUpperCase()}</span>
              )}
            </div>
            
            <div className="profile-info">
              <div className="profile-name">
                <h1>{profile.name}</h1>
                {profile.is_verified && <span className="verified-badge">✓</span>}
              </div>
              <p className="profile-nickname">@{profile.nickname}</p>
              {profile.bio && <p className="profile-bio">{profile.bio}</p>}
              
              <div className="profile-stats">
                <div className="stat">
                  <span className="stat-value">{profile.rating.toFixed(1)}</span>
                  <span className="stat-label">Рейтинг</span>
                  <div className="stars">
                    {renderStars(profile.rating)}
                  </div>
                </div>
                <div className="stat">
                  <span className="stat-value">{profile.completed_orders}</span>
                  <span className="stat-label">Заказов выполнено</span>
                </div>
                <div className="stat">
                  <span className="stat-label">На платформе с</span>
                  <span className="stat-value">{formatDate(profile.created_at)}</span>
                </div>
              </div>
            </div>

            {!isOwnProfile && isAuthenticated && (
              <div className="profile-actions">
                <Link 
                  href={`/chats/start/${profile.id}`}
                  className="action-button primary"
                >
                  Написать сообщение
                </Link>
              </div>
            )}
          </div>

          <div className="profile-content">
            {profile.skills && profile.skills.length > 0 && (
              <section className="profile-section">
                <h2>Навыки</h2>
                <div className="skills-list">
                  {profile.skills.map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {profile.portfolio && profile.portfolio.length > 0 && (
              <section className="profile-section">
                <h2>Портфолио</h2>
                <div className="portfolio-grid">
                  {profile.portfolio.map((item) => (
                    <div key={item.id} className="portfolio-item">
                      <div className="portfolio-image">
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.title} />
                        ) : (
                          <div className="placeholder-image">
                            <span>📁</span>
                          </div>
                        )}
                      </div>
                      <div className="portfolio-info">
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                        <span className="portfolio-date">
                          {formatDate(item.created_at)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {profile.reviews && profile.reviews.length > 0 && (
              <section className="profile-section">
                <h2>Отзывы ({profile.reviews.length})</h2>
                <div className="reviews-list">
                  {profile.reviews.map((review) => (
                    <div key={review.id} className="review-item">
                      <div className="review-header">
                        <div className="reviewer-info">
                          <span className="reviewer-name">{review.reviewer_name}</span>
                          <span className="reviewer-nickname">@{review.reviewer_nickname}</span>
                        </div>
                        <div className="review-rating">
                          {renderStars(review.rating)}
                        </div>
                      </div>
                      <p className="review-comment">{review.comment}</p>
                      <span className="review-date">
                        {formatDate(review.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        .user-profile-page {
          min-height: 100vh;
          background: #f8f9fa;
          padding: 2rem 0;
        }

        .container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        .loading-container, .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
          text-align: center;
        }

        .loading-spinner {
          border: 4px solid rgba(0, 0, 0, 0.1);
          border-left-color: #1ed760;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .back-button {
          background: #1ed760;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 600;
          margin-top: 1rem;
          display: inline-block;
        }

        .profile-header {
          background: white;
          border-radius: 15px;
          padding: 2rem;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          margin-bottom: 2rem;
          display: flex;
          align-items: flex-start;
          gap: 2rem;
        }

        .profile-avatar {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: #1ed760;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
          font-weight: 700;
          flex-shrink: 0;
        }

        .profile-avatar img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .profile-info {
          flex: 1;
        }

        .profile-name {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .profile-name h1 {
          margin: 0;
          font-size: 2rem;
          color: #333;
        }

        .verified-badge {
          background: #1ed760;
          color: white;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
        }

        .profile-nickname {
          color: #666;
          font-size: 1.1rem;
          margin: 0 0 1rem 0;
        }

        .profile-bio {
          color: #333;
          font-size: 1rem;
          line-height: 1.5;
          margin: 0 0 1.5rem 0;
        }

        .profile-stats {
          display: flex;
          gap: 2rem;
          flex-wrap: wrap;
        }

        .stat {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: #333;
        }

        .stat-label {
          font-size: 0.9rem;
          color: #666;
          margin-bottom: 0.25rem;
        }

        .stars {
          display: flex;
          gap: 0.1rem;
          margin-top: 0.25rem;
        }

        .star {
          font-size: 1rem;
        }

        .star.filled {
          color: #ffd700;
        }

        .star.half {
          color: #ffd700;
        }

        .star.empty {
          color: #ddd;
        }

        .profile-actions {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .action-button {
          background: #1ed760;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 600;
          text-align: center;
          transition: background-color 0.3s ease;
        }

        .action-button:hover {
          background: #18b853;
        }

        .profile-content {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .profile-section {
          background: white;
          border-radius: 15px;
          padding: 2rem;
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }

        .profile-section h2 {
          margin: 0 0 1.5rem 0;
          color: #333;
          font-size: 1.5rem;
        }

        .skills-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .skill-tag {
          background: #f0f0f0;
          color: #333;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.9rem;
        }

        .portfolio-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .portfolio-item {
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          overflow: hidden;
          transition: box-shadow 0.3s ease;
        }

        .portfolio-item:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .portfolio-image {
          height: 200px;
          background: #f5f5f5;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .portfolio-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .placeholder-image {
          font-size: 3rem;
          color: #ccc;
        }

        .portfolio-info {
          padding: 1rem;
        }

        .portfolio-info h3 {
          margin: 0 0 0.5rem 0;
          color: #333;
        }

        .portfolio-info p {
          margin: 0 0 0.5rem 0;
          color: #666;
          font-size: 0.9rem;
        }

        .portfolio-date {
          color: #999;
          font-size: 0.8rem;
        }

        .reviews-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .review-item {
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 1.5rem;
        }

        .review-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .reviewer-info {
          display: flex;
          flex-direction: column;
        }

        .reviewer-name {
          font-weight: 600;
          color: #333;
        }

        .reviewer-nickname {
          color: #666;
          font-size: 0.9rem;
        }

        .review-rating {
          display: flex;
          gap: 0.1rem;
        }

        .review-comment {
          color: #333;
          line-height: 1.5;
          margin: 0 0 0.5rem 0;
        }

        .review-date {
          color: #999;
          font-size: 0.8rem;
        }

        @media (max-width: 768px) {
          .profile-header {
            flex-direction: column;
            text-align: center;
          }

          .profile-stats {
            justify-content: center;
          }

          .portfolio-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  )
}
