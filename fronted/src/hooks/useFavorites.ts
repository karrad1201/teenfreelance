import { useState, useCallback } from 'react'
import { useAuth } from '@/providers/AuthProvider'

interface Favorite {
  id: number
  order_id: number
  title: string
  description: string
  price: number
  status: string
  priority: string
  created_at: string
}

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const { isAuthenticated } = useAuth()

  const fetchFavorites = useCallback(async (pageNum: number = 1) => {
    if (!isAuthenticated) return

    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/favorites/?page=${pageNum}&limit=10`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch favorites')
      }
      
      const data = await response.json()
      setFavorites(data.items || [])
      setTotal(data.total || 0)
      setPage(pageNum)
      setTotalPages(data.total_pages || 1)
    } catch (err) {
      console.error('Error fetching favorites:', err)
      setError('Ошибка загрузки избранного')
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  const removeFromFavorites = async (orderId: number): Promise<boolean> => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/favorites/${orderId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to remove favorite')
      }

      setFavorites(prev => prev.filter(fav => fav.order_id !== orderId))
      setTotal(prev => prev - 1)
      return true
    } catch (err) {
      console.error('Error removing favorite:', err)
      return false
    }
  }

  return {
    favorites,
    loading,
    error,
    total,
    page,
    totalPages,
    fetchFavorites,
    removeFromFavorites
  }
}

export const useFavoriteStatus = (orderId: number) => {
  const [isFavorite, setIsFavorite] = useState(false)
  const [favoriteCount, setFavoriteCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const { isAuthenticated } = useAuth()

  const checkFavoriteStatus = async () => {
    if (!isAuthenticated || orderId <= 0) return

    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/favorites/${orderId}/status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setIsFavorite(data.is_favorite)
        setFavoriteCount(data.count)
      }
    } catch (err) {
      console.error('Error checking favorite status:', err)
    } finally {
      setLoading(false)
    }
  }

  const toggleFavorite = async (): Promise<boolean> => {
    if (!isAuthenticated) return false

    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const method = isFavorite ? 'DELETE' : 'POST'
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/favorites/${orderId}`, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to toggle favorite')
      }

      setIsFavorite(!isFavorite)
      setFavoriteCount(prev => isFavorite ? prev - 1 : prev + 1)
      return true
    } catch (err) {
      console.error('Error toggling favorite:', err)
      return false
    } finally {
      setLoading(false)
    }
  }

  if (orderId > 0 && isAuthenticated) {
    checkFavoriteStatus()
  }

  return {
    isFavorite,
    favoriteCount,
    loading,
    toggleFavorite
  }
}


