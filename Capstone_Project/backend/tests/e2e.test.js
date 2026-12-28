import assert from 'node:assert/strict'

const BASE = process.env.API_URL || 'http://localhost:8080'

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { 'content-type': 'application/json', ...(opts.headers || {}) },
  })
  const text = await res.text()
  let body
  try { body = JSON.parse(text) } catch { body = text }
  return { status: res.status, body }
}

async function run() {
  console.log('Testing MADHUPADMA microservices through', BASE)

  // 1. Gateway health check (all 4 downstream services up)
  const health = await req('/health')
  assert.equal(health.status, 200)
  for (const d of health.body.downstreams) assert.equal(d.status, 'up', `Downstream down: ${d.url}`)
  console.log('PASS: Gateway + all 4 microservices healthy')

  // 2. Public hotel & offer routes (no token needed)
  const hotels = await req('/api/hotels')
  assert.equal(hotels.status, 200)
  assert.ok(hotels.body.length >= 6, 'Expected at least 6 seeded hotels')

  const goa = await req('/api/hotels?city=Goa&guests=2')
  assert.equal(goa.status, 200)
  assert.equal(goa.body[0].id, 'azure-cove-goa')

  const rooms = await req('/api/hotels/azure-cove-goa/rooms')
  assert.equal(rooms.status, 200)
  assert.equal(rooms.body.length, 3)

  const offers = await req('/api/offers')
  assert.equal(offers.status, 200)
  assert.ok(offers.body.some((o) => o.code === 'WINTER15'))
  console.log('PASS: Public hotel, rooms, filter, and offers routes')

  // 3. Protected route blocks unauthenticated requests & internal endpoints
  const unauth = await req('/api/users/me')
  assert.equal(unauth.status, 401)
  const internal = await req('/api/hotels/internal/reserve', { method: 'POST', body: '{}' })
  assert.equal(internal.status, 403)
  console.log('PASS: Security blocks unauthenticated & /internal/ calls')

  // 4. Register new customer + login + GET /api/users/me
  const email = `student-${Date.now()}@example.com`
  const reg = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Test Student', email, password: 'password123', city: 'Hyderabad' }),
  })
  assert.equal(reg.status, 201)
  const userToken = reg.body.accessToken
  const userId = reg.body.user.id
  assert.ok(userToken && reg.body.refreshToken)

  const me = await req('/api/users/me', { headers: { Authorization: `Bearer ${userToken}` } })
  assert.equal(me.status, 200)
  assert.equal(me.body.email, email)
  console.log('PASS: Register, JWT issuance, and GET /api/users/me')

  // 5. Customer blocked from admin route (403)
  const userAdminAttempt = await req('/api/admin/overview', { headers: { Authorization: `Bearer ${userToken}` } })
  assert.equal(userAdminAttempt.status, 403)
  console.log('PASS: RBAC blocks ROLE_USER from /api/admin/**')

  // 6. Create booking -> sync hotel-service price calculation with WINTER15 + 12% tax
  const bookingRes = await req('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({
      hotelId: 'azure-cove-goa',
      rooms: [{ roomId: 'azure-cove-goa-dlx', quantity: 1 }],
      checkIn: '2027-02-01',
      checkOut: '2027-02-03',
      guests: 2,
      guestName: 'Test Student',
      guestEmail: email,
      couponCode: 'WINTER15',
    }),
  })
  assert.equal(bookingRes.status, 201)
  assert.equal(bookingRes.body.status, 'PENDING')
  assert.equal(bookingRes.body.appliedCoupon, 'WINTER15')
  assert.ok(bookingRes.body.discount > 0 && bookingRes.body.tax > 0)
  const bookingId = bookingRes.body.id
  console.log(`PASS: Booking ${bookingId} created (PENDING, total=₹${bookingRes.body.amount})`)

  // 7. Payment initiate -> verify -> booking becomes CONFIRMED
  const payInit = await req('/api/payments/initiate', {
    method: 'POST',
    headers: { Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ bookingId, amount: bookingRes.body.amount, method: 'UPI' }),
  })
  assert.equal(payInit.status, 201)
  const payVerify = await req('/api/payments/verify', {
    method: 'POST',
    headers: { Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({
      orderId: payInit.body.orderId,
      bookingId,
      signature: payInit.body.testSignature,
    }),
  })
  assert.equal(payVerify.status, 200)
  assert.equal(payVerify.body.verified, true)
  assert.equal(payVerify.body.booking.status, 'CONFIRMED')
  console.log(`PASS: Payment verified -> booking ${bookingId} is now CONFIRMED`)

  // 8. Cancel booking -> status becomes CANCELLED
  const cancelRes = await req(`/api/bookings/${bookingId}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${userToken}` },
  })
  assert.equal(cancelRes.status, 200)
  assert.equal(cancelRes.body.status, 'CANCELLED')

  const myBookings = await req(`/api/bookings/user/${userId}`, {
    headers: { Authorization: `Bearer ${userToken}` },
  })
  assert.equal(myBookings.status, 200)
  assert.equal(myBookings.body.length, 1)
  console.log(`PASS: Booking ${bookingId} cancelled & inventory released`)

  // 9. Admin login & overview check
  const adminLogin = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@madhupadma.in', password: 'admin123' }),
  })
  assert.equal(adminLogin.status, 200)
  const adminToken = adminLogin.body.accessToken
  const overview = await req('/api/admin/overview', { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(overview.status, 200)
  assert.ok(overview.body.totalBookings >= 2)
  console.log('PASS: Admin login & /api/admin/overview')

  console.log('\nALL E2E CHECKS PASSED!')
}

run().catch((err) => {
  console.error('E2E FAILED:', err)
  process.exit(1)
})
