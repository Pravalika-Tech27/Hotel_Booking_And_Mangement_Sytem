'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi, clearTokens, getAccessToken, getRefreshToken, setTokens } from '@/lib/api'
import type { User } from '@/lib/types'

interface RegisterPayload {
  name: string
  email: string
  password: string
  phone?: string
  address?: string
  city?: string
  state?: string
  country?: string
}

type LoginResult = { ok: true; user: User } | { ok: false; error: string }

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string, role?: User['role']) => Promise<LoginResult>
  register: (data: RegisterPayload) => Promise<LoginResult>
  logout: () => void
  updateProfile: (data: Partial<User>) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Restore session from JWT if present
  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      setLoading(false)
      return
    }
    authApi
      .me()
      .then((me) => setUser(me as User))
      .catch(() => {
        clearTokens()
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback<AuthContextValue['login']>(async (email, password, role = 'customer') => {
    try {
      const res = await authApi.login(email, password)
      const signedIn = res.user as User
      if (role === 'admin' && signedIn.role !== 'admin') {
        return { ok: false, error: 'This account does not have admin access.' }
      }
      setTokens(res.accessToken, res.refreshToken)
      setUser(signedIn)
      return { ok: true, user: signedIn }
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Unable to sign in.' }
    }
  }, [])

  const register = useCallback<AuthContextValue['register']>(async (data) => {
    try {
      const res = await authApi.register(data as unknown as Record<string, unknown>)
      const signedUp = res.user as User
      setTokens(res.accessToken, res.refreshToken)
      setUser(signedUp)
      return { ok: true, user: signedUp }
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Unable to create account.' }
    }
  }, [])

  const logout = useCallback(() => {
    const refresh = getRefreshToken()
    if (refresh) authApi.logout(refresh).catch(() => {})
    clearTokens()
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (data: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...data } : prev))
    try {
      const updated = await authApi.updateMe(data as Record<string, unknown>)
      setUser(updated as User)
    } catch {
      // Keep optimistic state if offline
    }
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateProfile }),
    [user, loading, login, register, logout, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
