import type { Hotel, Offer, Room, User } from '@/lib/types'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'

const TOKEN_KEY = 'madhupadma_access_token'
const REFRESH_KEY = 'madhupadma_refresh_token'

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(REFRESH_KEY)
}

export function setTokens(accessToken: string, refreshToken?: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(TOKEN_KEY, accessToken)
  if (refreshToken) window.localStorage.setItem(REFRESH_KEY, refreshToken)
}

export function clearTokens() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(REFRESH_KEY)
}

let refreshPromise: Promise<string | null> | null = null

async function tryRefreshToken(): Promise<string | null> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return null
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (r) => {
        if (!r.ok) return null
        const data = (await r.json()) as { accessToken?: string; refreshToken?: string }
        if (!data.accessToken) return null
        setTokens(data.accessToken, data.refreshToken)
        return data.accessToken
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

export async function apiFetch<T>(path: string, options: RequestInit = {}, retryOn401 = true): Promise<T> {
  const token = getAccessToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  if (res.status === 401 && retryOn401 && !path.startsWith('/auth/')) {
    const newToken = await tryRefreshToken()
    if (newToken) {
      return apiFetch<T>(
        path,
        {
          ...options,
          headers: { ...headers, Authorization: `Bearer ${newToken}` },
        },
        false,
      )
    }
    clearTokens()
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `Request failed (${res.status})` }))
    throw new Error(err.error || `HTTP ${res.status}`)
  }

  return res.json() as Promise<T>
}

export const authApi = {
  register: (body: Record<string, unknown>) =>
    apiFetch<{ accessToken: string; refreshToken: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  login: (email: string, password: string) =>
    apiFetch<{ accessToken: string; refreshToken: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: (refreshToken: string | null) =>
    apiFetch<{ ok: boolean }>('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),
  me: () => apiFetch<User>('/users/me'),
  updateMe: (body: Record<string, unknown>) =>
    apiFetch<User>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
}

export const hotelApi = {
  list: (params?: { city?: string; checkIn?: string; guests?: number }) => {
    const qs = new URLSearchParams()
    if (params?.city) qs.set('city', params.city)
    if (params?.checkIn) qs.set('checkIn', params.checkIn)
    if (params?.guests) qs.set('guests', String(params.guests))
    const query = qs.toString()
    return apiFetch<Hotel[]>(`/hotels${query ? `?${query}` : ''}`)
  },
  getById: (id: string) => apiFetch<Hotel>(`/hotels/${id}`),
  getRooms: (id: string) => apiFetch<Room[]>(`/hotels/${id}/rooms`),
  offers: () => apiFetch<Offer[]>('/offers'),
}

export const bookingApi = {
  create: (body: Record<string, unknown>) =>
    apiFetch<any>('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  byUser: (userId: string) => apiFetch<any[]>(`/bookings/user/${userId}`),
  getById: (bookingId: string) => apiFetch<any>(`/bookings/${bookingId}`),
  cancel: (bookingId: string) =>
    apiFetch<any>(`/bookings/${bookingId}/cancel`, { method: 'PATCH' }),
}

export const paymentApi = {
  initiate: (body: { bookingId: string; amount: number; method: string }) =>
    apiFetch<any>('/payments/initiate', { method: 'POST', body: JSON.stringify(body) }),
  verify: (body: { orderId: string; bookingId: string; signature?: string }) =>
    apiFetch<any>('/payments/verify', { method: 'POST', body: JSON.stringify(body) }),
}

export const adminApi = {
  overview: () => apiFetch<any>('/admin/overview'),
  bookings: () => apiFetch<any[]>('/admin/bookings'),
  payments: () => apiFetch<any[]>('/admin/payments'),
  createHotel: (body: Record<string, unknown>) =>
    apiFetch<Hotel>('/admin/hotels', { method: 'POST', body: JSON.stringify(body) }),
  updateHotel: (id: string, body: Record<string, unknown>) =>
    apiFetch<Hotel>(`/admin/hotels/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteHotel: (id: string) =>
    apiFetch<{ deleted: string }>(`/admin/hotels/${id}`, { method: 'DELETE' }),
}
