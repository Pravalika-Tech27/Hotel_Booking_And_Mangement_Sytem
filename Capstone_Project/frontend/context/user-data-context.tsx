'use client'

import { createContext, useCallback, useContext, useState } from 'react'
import { initialNotifications, reviews as seedReviews } from '@/lib/data'
import type { AppNotification, Review } from '@/lib/types'

interface UserDataValue {
  wishlist: string[]
  toggleWishlist: (hotelId: string) => boolean
  notifications: AppNotification[]
  markRead: (id: string) => void
  markAllRead: () => void
  deleteNotification: (id: string) => void
  pushNotification: (message: string) => void
  reviews: Review[]
  addReview: (r: Omit<Review, 'id' | 'date'>) => void
  updateReview: (id: string, r: Partial<Review>) => void
  deleteReview: (id: string) => void
}

const UserDataContext = createContext<UserDataValue | null>(null)

export function UserDataProvider({ children }: { children: React.ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>(['rosewater-haveli-jaipur'])
  const [notifications, setNotifications] = useState(initialNotifications)
  const [reviews, setReviews] = useState<Review[]>(seedReviews)

  const toggleWishlist = useCallback(
    (hotelId: string) => {
      const added = !wishlist.includes(hotelId)
      setWishlist((prev) =>
        prev.includes(hotelId) ? prev.filter((id) => id !== hotelId) : [...prev, hotelId],
      )
      return added
    },
    [wishlist],
  )

  const markRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }, [])
  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])
  const deleteNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])
  const pushNotification = useCallback((message: string) => {
    setNotifications((prev) => [
      { id: `n-${Date.now()}`, message, date: new Date().toISOString().slice(0, 10), read: false },
      ...prev,
    ])
  }, [])

  const addReview = useCallback((r: Omit<Review, 'id' | 'date'>) => {
    setReviews((prev) => [
      { ...r, id: `r-${Date.now()}`, date: new Date().toISOString().slice(0, 10) },
      ...prev,
    ])
  }, [])
  const updateReview = useCallback((id: string, r: Partial<Review>) => {
    setReviews((prev) => prev.map((x) => (x.id === id ? { ...x, ...r } : x)))
  }, [])
  const deleteReview = useCallback((id: string) => {
    setReviews((prev) => prev.filter((x) => x.id !== id))
  }, [])

  return (
    <UserDataContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        notifications,
        markRead,
        markAllRead,
        deleteNotification,
        pushNotification,
        reviews,
        addReview,
        updateReview,
        deleteReview,
      }}
    >
      {children}
    </UserDataContext.Provider>
  )
}

export function useUserData() {
  const ctx = useContext(UserDataContext)
  if (!ctx) throw new Error('useUserData must be used within UserDataProvider')
  return ctx
}
