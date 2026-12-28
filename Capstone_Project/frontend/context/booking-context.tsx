'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/context/auth-context'
import { bookingApi, hotelApi, paymentApi } from '@/lib/api'
import { TAX_RATE } from '@/lib/data'
import { isoOffset, nightsBetween } from '@/lib/format'
import type {
  Booking,
  BookingStatus,
  Hotel,
  Offer,
  Room,
  SearchQuery,
  SelectedRoom,
} from '@/lib/types'

export interface GuestDetails {
  name: string
  email: string
  phone: string
  guests: number
  arrivalTime: string
  requests: string
}

interface BookingContextValue {
  search: SearchQuery
  setSearch: (q: Partial<SearchQuery>) => void
  hotelId: string | null
  hotels: Hotel[]
  setHotels: React.Dispatch<React.SetStateAction<Hotel[]>>
  loadingHotels: boolean
  apiError: string | null
  selection: SelectedRoom[]
  selectRoom: (hotelId: string, room: Room, quantity?: number) => void
  addRoom: (roomId: string) => void
  removeRoom: (roomId: string) => void
  clearSelection: () => void
  guest: GuestDetails | null
  setGuest: (g: GuestDetails) => void
  draftId: string
  totals: { nights: number; subtotal: number; tax: number; discount: number; total: number }
  coupon: Offer | null
  applyCoupon: (code: string) => { ok: boolean; message: string }
  bookings: Booking[]
  loadingBookings: boolean
  confirmBooking: (paymentMethod: string) => Promise<{ booking: Booking | null; error?: string }>
  updateBookingStatus: (id: string, status: BookingStatus) => Promise<void>
  lastBooking: Booking | null
  offers: Offer[]
  setOffers: React.Dispatch<React.SetStateAction<Offer[]>>
}

const BookingContext = createContext<BookingContextValue | null>(null)

function normalizeStatus(status: string): BookingStatus {
  const s = (status || '').toUpperCase()
  if (s === 'CONFIRMED') return 'Confirmed'
  if (s === 'CANCELLED') return 'Cancelled'
  if (s === 'COMPLETED') return 'Completed'
  return 'Pending'
}

function mapApiBooking(b: any): Booking {
  return {
    id: b.id,
    hotelId: b.hotelId,
    hotelName: b.hotelName,
    roomName: b.roomName,
    guestName: b.guestName,
    guestEmail: b.guestEmail,
    checkIn: b.checkIn,
    checkOut: b.checkOut,
    guests: Number(b.guests || 1),
    rooms: Number(b.rooms || 1),
    amount: Number(b.amount || 0),
    status: normalizeStatus(b.status),
    createdAt: b.createdAt || new Date().toISOString().slice(0, 10),
  }
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [search, setSearchState] = useState<SearchQuery>({
    destination: '',
    checkIn: isoOffset(7),
    checkOut: isoOffset(10),
    adults: 2,
    children: 0,
    rooms: 1,
  })
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loadingHotels, setLoadingHotels] = useState(true)
  const [loadingBookings, setLoadingBookings] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [hotelId, setHotelId] = useState<string | null>(null)
  const [selection, setSelection] = useState<SelectedRoom[]>([])
  const [guest, setGuest] = useState<GuestDetails | null>(null)
  const [draftId, setDraftId] = useState('PENDING')
  const [coupon, setCoupon] = useState<Offer | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [lastBooking, setLastBooking] = useState<Booking | null>(null)
  const [offers, setOffers] = useState<Offer[]>([])

  // Fetch live hotels & offers from hotel-service via api-gateway
  useEffect(() => {
    let active = true
    setLoadingHotels(true)
    Promise.all([hotelApi.list(), hotelApi.offers()])
      .then(([hotelList, offerList]) => {
        if (!active) return
        setHotels(hotelList as Hotel[])
        setOffers(offerList as Offer[])
        setApiError(null)
      })
      .catch((err) => {
        if (!active) return
        setApiError(err instanceof Error ? err.message : 'Unable to load hotels from API.')
      })
      .finally(() => {
        if (active) setLoadingHotels(false)
      })
    return () => { active = false }
  }, [])

  // Fetch authenticated user's bookings from booking-service
  useEffect(() => {
    if (!user) {
      setBookings([])
      return
    }
    let active = true
    setLoadingBookings(true)
    bookingApi
      .byUser(user.id)
      .then((list) => {
        if (!active) return
        setBookings((list as any[]).map(mapApiBooking))
      })
      .catch((err) => {
        if (!active) return
        setApiError(err instanceof Error ? err.message : 'Unable to load bookings.')
      })
      .finally(() => {
        if (active) setLoadingBookings(false)
      })
    return () => { active = false }
  }, [user])

  const setSearch = useCallback(
    (q: Partial<SearchQuery>) => setSearchState((prev) => ({ ...prev, ...q })),
    [],
  )

  const selectRoom = useCallback(
    (hId: string, room: Room, quantity = 1) => {
      if (hotelId !== hId) {
        setHotelId(hId)
        setSelection([{ room, quantity }])
        setCoupon(null)
        return
      }
      setSelection((sel) => {
        const existing = sel.find((s) => s.room.id === room.id)
        if (existing) return sel.map((s) => (s.room.id === room.id ? { ...s, quantity } : s))
        return [...sel, { room, quantity }]
      })
    },
    [hotelId],
  )

  const addRoom = useCallback((roomId: string) => {
    setSelection((sel) =>
      sel.map((s) =>
        s.room.id === roomId
          ? { ...s, quantity: Math.min(s.room.available, s.quantity + 1) }
          : s,
      ),
    )
  }, [])

  const removeRoom = useCallback((roomId: string) => {
    setSelection((sel) =>
      sel
        .map((s) => (s.room.id === roomId ? { ...s, quantity: s.quantity - 1 } : s))
        .filter((s) => s.quantity > 0),
    )
  }, [])

  const clearSelection = useCallback(() => {
    setSelection([])
    setHotelId(null)
    setCoupon(null)
    setGuest(null)
  }, [])

  // Estimate for display before checkout; authoritative totals always come from booking-service
  const totals = useMemo(() => {
    const nights = nightsBetween(search.checkIn, search.checkOut)
    const subtotal = selection.reduce((sum, s) => sum + s.room.price * s.quantity, 0) * nights
    let discount = 0
    if (coupon && subtotal >= coupon.minAmount) {
      discount =
        coupon.discountType === 'Percentage'
          ? Math.round((subtotal * coupon.value) / 100)
          : coupon.value
    }
    const tax = Math.round((subtotal - discount) * TAX_RATE)
    return { nights, subtotal, tax, discount, total: subtotal - discount + tax }
  }, [selection, search.checkIn, search.checkOut, coupon])

  const applyCoupon = useCallback(
    (code: string) => {
      const today = new Date().toISOString().slice(0, 10)
      const offer = offers.find(
        (o) =>
          o.code.toLowerCase() === code.trim().toLowerCase() &&
          o.status === 'Active' &&
          (!o.startDate || today >= o.startDate) &&
          (!o.endDate || today <= o.endDate),
      )
      if (!offer) return { ok: false, message: 'This coupon is invalid or expired.' }
      if (totals.subtotal < offer.minAmount)
        return {
          ok: false,
          message: `Minimum booking of ₹${offer.minAmount.toLocaleString('en-IN')} required.`,
        }
      setCoupon(offer)
      return { ok: true, message: `${offer.name} applied.` }
    },
    [offers, totals.subtotal],
  )

  const confirmBooking = useCallback(
    async (paymentMethod: string): Promise<{ booking: Booking | null; error?: string }> => {
      if (!hotelId || !guest || selection.length === 0) {
        return { booking: null, error: 'Please select a room and enter guest details.' }
      }
      setApiError(null)
      try {
        // 1. Create PENDING booking via booking-service (authoritative price & availability check)
        const created = await bookingApi.create({
          hotelId,
          rooms: selection.map((s) => ({ roomId: s.room.id, quantity: s.quantity })),
          checkIn: search.checkIn,
          checkOut: search.checkOut,
          guests: guest.guests,
          guestName: guest.name,
          guestEmail: guest.email,
          guestPhone: guest.phone,
          couponCode: coupon?.code,
        })

        let finalRaw = created

        // 2. For online payment methods, initiate & verify test-mode payment -> marks CONFIRMED
        if (paymentMethod !== 'hotel') {
          const initiated = await paymentApi.initiate({
            bookingId: created.id,
            amount: created.amount,
            method: paymentMethod.toUpperCase(),
          })

          const verified = await paymentApi.verify({
            orderId: initiated.orderId,
            bookingId: created.id,
            signature: initiated.testSignature,
          })

          finalRaw = verified.booking || created
        }

        const mapped = mapApiBooking(finalRaw)
        setBookings((prev) => [mapped, ...prev.filter((b) => b.id !== mapped.id)])
        setLastBooking(mapped)
        setDraftId(mapped.id)
        setSelection([])
        setCoupon(null)
        return { booking: mapped }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Booking failed.'
        setApiError(message)
        return { booking: null, error: message }
      }
    },
    [hotelId, guest, selection, search.checkIn, search.checkOut, coupon],
  )

  const updateBookingStatus = useCallback(async (id: string, status: BookingStatus) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)))
    if (status === 'Cancelled') {
      try {
        await bookingApi.cancel(id)
      } catch (err) {
        setApiError(err instanceof Error ? err.message : 'Failed to cancel booking.')
      }
    }
  }, [])

  const value: BookingContextValue = {
    search,
    setSearch,
    hotelId,
    hotels,
    setHotels,
    loadingHotels,
    apiError,
    selection,
    selectRoom,
    addRoom,
    removeRoom,
    clearSelection,
    guest,
    setGuest,
    draftId,
    totals,
    coupon,
    applyCoupon,
    bookings,
    loadingBookings,
    confirmBooking,
    updateBookingStatus,
    lastBooking,
    offers,
    setOffers,
  }

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking must be used within BookingProvider')
  return ctx
}
