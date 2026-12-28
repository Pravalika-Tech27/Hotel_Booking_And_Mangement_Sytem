import 'dotenv/config'
import crypto from 'node:crypto'
import express from 'express'
import { createLocalDb, INTERNAL_KEY } from '../shared/store.js'

const app = express()
app.use(express.json())

const PORT = Number(process.env.PAYMENT_PORT || 8084)
const BOOKING_SERVICE_URL = process.env.BOOKING_SERVICE_URL || 'http://localhost:8083'

const db = createLocalDb('payment_db', {
  payments: [
    {
      id: 'TXN-90311',
      orderId: 'ORD-90311',
      bookingId: 'AUR-48213',
      userId: 'C-1001',
      amount: 57792,
      method: 'Card',
      status: 'PAID',
      createdAt: '2026-12-20T10:00:00.000Z',
    },
  ],
})

function signOrder(orderId, bookingId, amount) {
  return crypto
    .createHmac('sha256', INTERNAL_KEY())
    .update(`${orderId}|${bookingId}|${amount}`)
    .digest('hex')
}

function safeHexEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  if (a.length !== b.length) return false
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'))
  } catch {
    return false
  }
}

function requireAdmin(req, res, next) {
  if (req.headers['x-user-role'] !== 'ROLE_ADMIN') {
    return res.status(403).json({ error: 'Admin role required.' })
  }
  next()
}

app.get('/health', (_req, res) => res.json({ service: 'payment-service', db: 'payment_db', status: 'ok' }))

// POST /api/payments/initiate (test-mode payment intent)
app.post('/api/payments/initiate', async (req, res) => {
  const userId = req.headers['x-user-id']
  const userRole = req.headers['x-user-role']
  const { bookingId, amount, method } = req.body || {}
  if (!userId) return res.status(401).json({ error: 'Missing X-User-Id header.' })
  if (!bookingId || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({ error: 'bookingId and positive amount are required.' })
  }

  let authoritativeAmount = Number(amount)
  try {
    const bookingResp = await fetch(`${BOOKING_SERVICE_URL}/api/bookings/${encodeURIComponent(bookingId)}`, {
      headers: {
        'x-user-id': String(userId),
        'x-user-role': String(userRole || 'ROLE_USER'),
      },
      signal: AbortSignal.timeout(5000),
    })
    const booking = await bookingResp.json()
    if (!bookingResp.ok) {
      return res.status(bookingResp.status).json({ error: booking.error || 'Booking not found or unauthorized.' })
    }
    if (booking.status === 'CANCELLED') {
      return res.status(409).json({ error: 'Cannot initiate payment for a cancelled booking.' })
    }
    if (booking.status === 'CONFIRMED') {
      return res.status(409).json({ error: 'Booking is already paid and confirmed.' })
    }
    authoritativeAmount = Number(booking.amount)
  } catch (err) {
    console.error('[payment-service] booking-service lookup error:', err.message)
    return res.status(502).json({ error: 'Unable to reach booking-service to validate booking.' })
  }

  const orderId = `ORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
  const txnId = `TXN-${crypto.randomInt(100000, 999999)}`
  const testSignature = signOrder(orderId, bookingId, authoritativeAmount)

  const payment = {
    id: txnId,
    orderId,
    bookingId,
    userId,
    amount: authoritativeAmount,
    currency: 'INR',
    method: method || 'Card',
    status: 'INITIATED',
    mode: 'TEST',
    createdAt: new Date().toISOString(),
  }

  const data = db.read()
  data.payments.unshift(payment)
  db.write(data)

  res.status(201).json({
    ...payment,
    // Returned in test mode so the frontend/reviewer can immediately call /verify
    testSignature,
  })
})

// POST /api/payments/verify -> notifies booking-service to mark booking CONFIRMED
app.post('/api/payments/verify', async (req, res) => {
  const callerId = req.headers['x-user-id']
  const callerRole = req.headers['x-user-role']
  const { orderId, bookingId, signature } = req.body || {}
  if (!orderId || !bookingId || !signature) {
    return res.status(400).json({ error: 'orderId, bookingId, and signature are required.' })
  }

  const data = db.read()
  const payment = data.payments.find((p) => p.orderId === orderId && p.bookingId === bookingId)
  if (!payment) return res.status(404).json({ error: 'Payment order not found.' })

  if (callerRole !== 'ROLE_ADMIN' && payment.userId !== callerId) {
    return res.status(403).json({ error: 'Forbidden: cannot verify another user payment.' })
  }
  if (payment.status === 'PAID') {
    return res.status(409).json({ error: 'Payment order has already been verified.' })
  }

  const expected = signOrder(payment.orderId, payment.bookingId, payment.amount)
  if (!safeHexEqual(String(signature), expected)) {
    payment.status = 'FAILED'
    db.write(data)
    return res.status(400).json({ error: 'Invalid payment signature.' })
  }

  payment.status = 'PAID'
  payment.verifiedAt = new Date().toISOString()
  db.write(data)

  // Notify booking-service synchronously to mark the booking CONFIRMED
  try {
    const confirmResp = await fetch(`${BOOKING_SERVICE_URL}/api/internal/bookings/${bookingId}/confirm`, {
      method: 'PATCH',
      headers: {
        'content-type': 'application/json',
        'x-internal-key': INTERNAL_KEY(),
      },
      body: JSON.stringify({ paymentRef: payment.id }),
      signal: AbortSignal.timeout(5000),
    })

    const confirmedBooking = await confirmResp.json()
    if (!confirmResp.ok) {
      return res.status(confirmResp.status).json({
        error: confirmedBooking.error || 'Payment verified, but booking confirmation failed.',
        payment,
      })
    }

    res.json({
      verified: true,
      payment,
      booking: confirmedBooking,
    })
  } catch (err) {
    console.error('[payment-service] booking-service confirm error:', err.message)
    res.status(502).json({
      error: 'Payment verified, but booking-service is unreachable.',
      payment,
    })
  }
})

app.get('/api/payments/user/:userId', (req, res) => {
  const callerId = req.headers['x-user-id']
  const callerRole = req.headers['x-user-role']
  if (callerRole !== 'ROLE_ADMIN' && callerId !== req.params.userId) {
    return res.status(403).json({ error: 'Forbidden.' })
  }
  res.json(db.read().payments.filter((p) => p.userId === req.params.userId))
})

app.get('/api/admin/payments', requireAdmin, (_req, res) => {
  res.json(db.read().payments)
})

app.listen(PORT, () => console.log(`[payment-service] listening on http://localhost:${PORT} (DB: payment_db)`))
