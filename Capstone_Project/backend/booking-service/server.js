import 'dotenv/config'
import crypto from 'node:crypto'
import express from 'express'
import { createLocalDb, INTERNAL_KEY } from '../shared/store.js'

const app = express()
app.use(express.json())

const PORT = Number(process.env.BOOKING_PORT || 8083)
const HOTEL_SERVICE_URL = process.env.HOTEL_SERVICE_URL || 'http://localhost:8082'

const SEED_BOOKINGS = [
  {
    id: 'AUR-48213',
    userId: 'C-1001',
    hotelId: 'azure-cove-goa',
    hotelName: 'Azure Cove Resort',
    roomName: '1× Deluxe King',
    roomsReserved: [{ roomId: 'azure-cove-goa-dlx', quantity: 1 }],
    guestName: 'Ananya Rao',
    guestEmail: 'ananya@example.com',
    checkIn: '2027-01-14',
    checkOut: '2027-01-18',
    guests: 2,
    rooms: 1,
    subtotal: 51600,
    discount: 0,
    tax: 6192,
    amount: 57792,
    status: 'CONFIRMED',
    paymentRef: 'TXN-90311',
    createdAt: '2026-12-20',
  },
]

const db = createLocalDb('booking_db', { bookings: SEED_BOOKINGS })

function requireInternal(req, res, next) {
  if (req.headers['x-internal-key'] !== INTERNAL_KEY()) {
    return res.status(403).json({ error: 'Invalid internal service key.' })
  }
  next()
}

function requireAdmin(req, res, next) {
  if (req.headers['x-user-role'] !== 'ROLE_ADMIN') {
    return res.status(403).json({ error: 'Admin role required.' })
  }
  next()
}

function calcNights(checkIn, checkOut) {
  const start = new Date(checkIn)
  const end = new Date(checkOut)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return diff >= 1 ? diff : null
}

function genBookingId(existingBookings) {
  const ids = new Set(existingBookings.map((b) => b.id))
  for (let i = 0; i < 20; i++) {
    const candidate = `AUR-${crypto.randomInt(10000, 99999)}`
    if (!ids.has(candidate)) return candidate
  }
  return `AUR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
}

app.get('/health', (_req, res) => res.json({ service: 'booking-service', db: 'booking_db', status: 'ok' }))

// Create booking (PENDING) -> synchronously verifies availability & calculates price via hotel-service
app.post('/api/bookings', async (req, res) => {
  const userId = req.headers['x-user-id']
  if (!userId) return res.status(401).json({ error: 'Missing X-User-Id header.' })
  const { hotelId, rooms, checkIn, checkOut, guests, guestName, guestEmail, guestPhone, couponCode } = req.body || {}

  if (!hotelId || !Array.isArray(rooms) || rooms.length === 0 || !checkIn || !checkOut) {
    return res.status(400).json({ error: 'hotelId, rooms[], checkIn, and checkOut are required.' })
  }

  const nights = calcNights(checkIn, checkOut)
  if (!nights) {
    return res.status(400).json({ error: 'checkOut date must be after checkIn date.' })
  }

  try {
    const quoteResp = await fetch(`${HOTEL_SERVICE_URL}/api/hotels/internal/reserve`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-internal-key': INTERNAL_KEY(),
      },
      body: JSON.stringify({ hotelId, rooms, nights, couponCode }),
      signal: AbortSignal.timeout(5000),
    })

    const quote = await quoteResp.json()
    if (!quoteResp.ok) {
      return res.status(quoteResp.status).json({ error: quote.error || 'Failed to verify room availability.' })
    }

    const data = db.read()
    const booking = {
      id: genBookingId(data.bookings),
      userId,
      hotelId: quote.hotelId,
      hotelName: quote.hotelName,
      roomName: quote.roomName,
      roomsReserved: rooms.map((r) => ({ roomId: r.roomId, quantity: Math.max(1, Number(r.quantity || 1)) })),
      guestName: guestName || 'Guest',
      guestEmail: guestEmail || '',
      guestPhone: guestPhone || '',
      checkIn,
      checkOut,
      nights: quote.nights,
      guests: Number(guests || 2),
      rooms: quote.roomsCount,
      subtotal: quote.subtotal,
      discount: quote.discount,
      tax: quote.tax,
      amount: quote.total,
      appliedCoupon: quote.appliedCoupon,
      status: 'PENDING',
      paymentRef: null,
      createdAt: new Date().toISOString().slice(0, 10),
    }

    data.bookings.unshift(booking)
    db.write(data)

    res.status(201).json(booking)
  } catch (err) {
    console.error('[booking-service] hotel-service call failed:', err.message)
    res.status(502).json({ error: 'Unable to reach hotel-service for pricing & availability.' })
  }
})

app.get('/api/bookings/user/:userId', (req, res) => {
  const callerId = req.headers['x-user-id']
  const callerRole = req.headers['x-user-role']
  if (callerRole !== 'ROLE_ADMIN' && callerId !== req.params.userId) {
    return res.status(403).json({ error: 'Forbidden: cannot access another user bookings.' })
  }
  const list = db.read().bookings.filter((b) => b.userId === req.params.userId)
  res.json(list)
})

app.get('/api/bookings/:bookingId', (req, res) => {
  const callerId = req.headers['x-user-id']
  const callerRole = req.headers['x-user-role']
  const booking = db.read().bookings.find((b) => b.id === req.params.bookingId)
  if (!booking) return res.status(404).json({ error: 'Booking not found.' })
  if (callerRole !== 'ROLE_ADMIN' && booking.userId !== callerId) {
    return res.status(403).json({ error: 'Forbidden.' })
  }
  res.json(booking)
})

app.patch('/api/bookings/:id/cancel', async (req, res) => {
  const callerId = req.headers['x-user-id']
  const callerRole = req.headers['x-user-role']
  const data = db.read()
  const booking = data.bookings.find((b) => b.id === req.params.id)
  if (!booking) return res.status(404).json({ error: 'Booking not found.' })
  if (callerRole !== 'ROLE_ADMIN' && booking.userId !== callerId) {
    return res.status(403).json({ error: 'Forbidden.' })
  }
  if (booking.status === 'CANCELLED') return res.json(booking)

  booking.status = 'CANCELLED'
  booking.cancelledAt = new Date().toISOString()
  db.write(data)

  // Release room inventory back to hotel-service (best effort)
  try {
    await fetch(`${HOTEL_SERVICE_URL}/api/hotels/internal/release`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-internal-key': INTERNAL_KEY() },
      body: JSON.stringify({ hotelId: booking.hotelId, rooms: booking.roomsReserved }),
      signal: AbortSignal.timeout(5000),
    })
  } catch (err) {
    console.error(`[booking-service] Failed to release inventory for ${booking.id}:`, err.message)
  }

  res.json(booking)
})

// Admin routes
app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
  res.json(db.read().bookings)
})

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const bookings = db.read().bookings
  const confirmed = bookings.filter((b) => b.status === 'CONFIRMED')
  const pending = bookings.filter((b) => b.status === 'PENDING')
  const cancelled = bookings.filter((b) => b.status === 'CANCELLED')
  const revenue = confirmed.reduce((sum, b) => sum + Number(b.amount || 0), 0)

  res.json({
    totalBookings: bookings.length,
    confirmedBookings: confirmed.length,
    pendingBookings: pending.length,
    cancelledBookings: cancelled.length,
    totalRevenue: revenue,
    recentBookings: bookings.slice(0, 10),
  })
})

// Internal endpoint called by payment-service upon successful payment verification
function handleConfirmBooking(req, res) {
  const { paymentRef } = req.body || {}
  const id = req.params.id || req.params.bookingId
  const data = db.read()
  const booking = data.bookings.find((b) => b.id === id)
  if (!booking) return res.status(404).json({ error: 'Booking not found.' })
  if (booking.status === 'CANCELLED') {
    return res.status(409).json({ error: 'Cannot confirm a cancelled booking.' })
  }
  if (booking.status === 'CONFIRMED') {
    if (paymentRef && booking.paymentRef && booking.paymentRef !== paymentRef) {
      return res.status(409).json({ error: 'Booking is already confirmed with a different payment.' })
    }
    return res.json(booking)
  }
  booking.status = 'CONFIRMED'
  booking.paymentRef = paymentRef || booking.paymentRef
  booking.confirmedAt = new Date().toISOString()
  db.write(data)
  res.json(booking)
}

app.patch('/api/internal/bookings/:id/confirm', requireInternal, handleConfirmBooking)
app.post('/api/bookings/internal/:bookingId/confirm', requireInternal, handleConfirmBooking)

app.listen(PORT, () => console.log(`[booking-service] listening on http://localhost:${PORT} (DB: booking_db)`))
