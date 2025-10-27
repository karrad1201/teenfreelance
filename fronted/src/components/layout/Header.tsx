'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/providers/AuthProvider'

interface SearchResult {
  id: string
  name: string
}

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  
  const { user, loading, isAuthenticated, logout } = useAuth()

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([])
      return
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/search/?q=${encodeURIComponent(query)}&limit=5`)
      if (response.ok) {
        const data = await response.json()
        const allResults = [
          ...data.orders.map((order: any) => ({ id: order.id, name: order.name, type: 'order' })),
          ...data.users.map((user: any) => ({ id: user.id, name: user.name, type: 'user' })),
          ...data.categories.map((category: any) => ({ id: category.id, name: category.name, type: 'category' }))
        ]
        setSearchResults(allResults.slice(0, 5))
      } else {
        setSearchResults([])
      }
    } catch (error) {
      console.error('Search error:', error)
      setSearchResults([])
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      setShowDropdown(false)
      router.push('/')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const handleMouseEnter = () => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current)
    }
    setShowDropdown(true)
  }

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setShowDropdown(false)
    }, 300)
  }

  const handleDropdownMouseEnter = () => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current)
    }
  }

  const handleDropdownMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setShowDropdown(false)
    }, 300)
  }

  return (
    <header className="header">
      <nav className="navbar">
        <Link href="/" className="logo-placeholder">
          <div className="logo-text">TeenFreelance</div>
        </Link>
        
        <div className="nav-center">
          <ul className="nav-links">
            <li><Link href="/orders">Заказы</Link></li>
            <li><Link href="/portfolio">Портфолио</Link></li>
            <li><Link href="/community">Сообщество</Link></li>
            <li><Link href="/about">О нас</Link></li>
            <li><Link href="/contacts">Контакты</Link></li>
            {isAuthenticated && <li><Link href="/chats">Чаты</Link></li>}
          </ul>
        </div>

        <div className="nav-right">
          <div className="search-container">
            <div className={`search ${isSearchFocused ? 'search-focused' : ''}`}>
              <input
                type="text"
                placeholder="Поиск..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  handleSearch(e.target.value)
                }}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
              />
              <button className={`search-button ${isSearchFocused ? 'search-button-focused' : ''}`} onClick={() => handleSearch(searchQuery)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.3-4.3"/>
                </svg>
              </button>
            </div>
            
            {searchResults.length > 0 && (
              <div className="search-results">
                {searchResults.map((result) => (
                  <div 
                    key={result.id} 
                    className="search-result-item"
                    onClick={() => {
                      if (result.type === 'order') {
                        router.push(`/orders/${result.id}`)
                      } else if (result.type === 'user') {
                        router.push(`/users/${result.id}`)
                      } else if (result.type === 'category') {
                        router.push(`/orders?category=${result.id}`)
                      }
                      setSearchQuery('')
                      setSearchResults([])
                    }}
                  >
                    <span className="result-type">{result.type === 'order' ? '📋' : result.type === 'user' ? '👤' : '📂'}</span>
                    <span className="result-name">{result.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Блок с балансом - показываем только если пользователь авторизован */}
          {isAuthenticated && user && (
            <div className="currency-balance">
              <div className="currency-section">
                <span className="currency-amount">{user.balance?.toLocaleString('ru-RU') || '0'}</span>
                <span className="currency-code">₽</span>
              </div>
            </div>
          )}



          <div 
            className="account-dropdown"
            ref={dropdownRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <button className="account-button">
              <div className="account-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
            </button>

            {showDropdown && (
              <div 
                className="dropdown-menu"
                onMouseEnter={handleDropdownMouseEnter}
                onMouseLeave={handleDropdownMouseLeave}
              >
                {isAuthenticated && user ? (
                  <div className="account-mini-info">
                    <div className="user-name">
                      <b>{user.name || 'Пользователь'}</b> (@{user.nickname || 'username'})
                      {user.admin_verified && <span className="support-badge"> ✅</span>}
                    </div>
                    <div className="user-email">{user.email || 'email@example.com'}</div>
                    <div className="ratings">
                      <div>Рейтинг заказчика: {user.customer_rating || 0}</div>
                      <div>Рейтинг исполнителя: {user.executor_rating || 0}</div>
                    </div>
                    
                    <button className="dropdown-btn" onClick={() => router.push('/profile')}>
                      Профиль
                    </button>
                    <button className="dropdown-btn" onClick={() => router.push('/chats')}>
                      Чаты
                    </button>
                    <button className="dropdown-btn logout" onClick={handleLogout}>
                      Выйти
                    </button>
                  </div>
                ) : (
                  <div className="account-guest-links">
                    <Link href="/login" className="guest-link login">
                      Вход
                    </Link>
                    <Link href="/register" className="guest-link register">
                      Регистрация
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>

      <style jsx>{`
        .header {
          background: black;
          border-bottom: 1px solid #333;
          position: sticky;
          top: 0;
          z-index: 1000;
        }

        .navbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 1200px;
          margin: 0 auto;
          padding: 1rem 2rem;
          height: 70px;
        }

        .logo-placeholder {
          font-size: 1.5rem;
          font-weight: bold;
          color: #1ed760;
          text-decoration: none;
        }

        .logo-text {
          font-size: 1.5rem;
          font-weight: bold;
          color: #1ed760;
        }

        .nav-center {
          flex: 1;
          display: flex;
          justify-content: center;
        }

        .nav-links {
          display: flex;
          list-style: none;
          gap: 2rem;
          margin: 0;
          padding: 0;
        }

        .nav-links a {
          text-decoration: none;
          color: #ffffff;
          font-weight: 500;
          transition: color 0.3s ease;
        }

        .nav-links a:hover {
          color: #1ed760;
        }

        .nav-right {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        /* Поиск */
        .search-container {
          position: relative;
        }

        .search {
          display: flex;
          align-items: center;
          background: #1a1a1a;
          border: 1px solid #333;
          border-radius: 25px;
          padding: 0.3rem 0.3rem 0.3rem 1rem;
          transition: all 0.3s ease;
        }

        .search-focused {
          border-color: #1ed760;
          background: #222;
        }

        .search input {
          background: transparent;
          border: none;
          outline: none;
          width: 180px;
          color: #ffffff;
          font-size: 0.9rem;
        }

        .search input::placeholder {
          color: #888;
        }

        .search-button {
          background: #1ed760;
          border: none;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          cursor: pointer;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .search-button:hover,
        .search-button-focused {
          background: #ffffff;
          color: #1ed760;
        }

        .search-results {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: #1a1a1a;
          border: 1px solid #333;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          z-index: 1001;
          max-height: 200px;
          overflow-y: auto;
          margin-top: 0.5rem;
        }

        .search-result-item {
          padding: 0.75rem 1rem;
          cursor: pointer;
          border-bottom: 1px solid #333;
          transition: background-color 0.2s ease;
          color: #ffffff;
        }

        .search-result-item:hover {
          background-color: #333;
        }

        .search-result-item:last-child {
          border-bottom: none;
        }

        /* Блок с балансом */
        .currency-balance {
          display: flex;
          align-items: center;
          background: #1a1a1a;
          border: 1px solid #333;
          border-radius: 20px;
          padding: 0.4rem 0.8rem;
          gap: 0.6rem;
        }

        .currency-section {
          display: flex;
          align-items: center;
          gap: 0.3rem;
        }

        .currency-amount {
          font-weight: 600;
          color: #ffffff;
          font-size: 0.85rem;
        }

        .currency-code {
          font-weight: 600;
          color: #1ed760;
          font-size: 0.75rem;
        }

        .account-dropdown {
          position: relative;
        }

        .account-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          transition: background-color 0.3s ease;
        }

        .account-button:hover {
          background-color: #333;
        }

        .account-icon {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
        }

        .dropdown-menu {
          position: absolute;
          top: 100%;
          right: 0;
          background: #1a1a1a;
          border: 1px solid #333;
          border-radius: 12px;
          box-shadow: 0 8px 25px rgba(0,0,0,0.5);
          min-width: 280px;
          z-index: 1001;
          margin-top: 0.5rem;
          animation: dropdownAppear 0.2s ease-out;
        }

        @keyframes dropdownAppear {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .account-mini-info {
          padding: 1.5rem;
          color: #ffffff;
        }

        .user-name {
          font-size: 1.1rem;
          margin-bottom: 0.5rem;
          color: #ffffff;
        }

        .support-badge {
          color: #1ed760;
        }

        .user-email {
          color: #cccccc;
          margin-bottom: 1rem;
          font-size: 0.9rem;
        }

        .ratings {
          margin-bottom: 1.5rem;
          font-size: 0.9rem;
          color: #cccccc;
        }

        .ratings div {
          margin-bottom: 0.25rem;
        }

        .dropdown-btn {
          width: 100%;
          padding: 0.75rem;
          margin-top: 0.5rem;
          background: #1ed760;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .dropdown-btn:hover {
          background: #18b853;
          transform: translateY(-1px);
        }

        .dropdown-btn.logout {
          background: #ff4444;
        }

        .dropdown-btn.logout:hover {
          background: #cc3333;
        }

        .account-guest-links {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .guest-link {
          display: block;
          padding: 0.75rem;
          text-align: center;
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .guest-link.login {
          background: #1ed760;
          color: white;
        }

        .guest-link.login:hover {
          background: #18b853;
        }

        .guest-link.register {
          background: transparent;
          color: #1ed760;
          border: 2px solid #1ed760;
        }

        .guest-link.register:hover {
          background: #1ed760;
          color: white;
        }

        @media (max-width: 768px) {
          .navbar {
            padding: 1rem;
            flex-wrap: wrap;
            height: auto;
            min-height: 70px;
          }

          .nav-center {
            order: 3;
            width: 100%;
            margin-top: 1rem;
          }

          .nav-links {
            gap: 1rem;
            flex-wrap: wrap;
            justify-content: center;
          }

          .search input {
            width: 120px;
          }

          .currency-balance {
            display: none;
          }
        }


      `}</style>
    </header>
  )