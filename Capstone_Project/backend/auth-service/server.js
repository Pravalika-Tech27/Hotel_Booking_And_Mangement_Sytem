import 'dotenv/config'
import crypto from 'node:crypto'
import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { createLocalDb, JWT_SECRET } from '../shared/store.js'

const app = express()
app.use(express.json())

const PORT = Number(process.env.AUTH_PORT || 8081)
const db = createLocalDb('auth_db', { users: [], refreshTokens: [] })

const ACCESS_TTL = '15m'
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000

function toSafeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || '',
    role: u.role === 'ROLE_ADMIN' ? 'admin' : 'customer',
    roleCode: u.role,
    address: u.address || '',
    city: u.city || '',
    state: u.state || '',
    country: u.country || 'India',
    createdAt: u.createdAt,
  }
}

async function seedDefaults() {
  const data = db.read()
  let changed = false

  const ensure = async (user) => {
    if (data.users.some((u) => u.email.toLowerCase() === user.email.toLowerCase())) return
    const passwordHash = await bcrypt.hash(user.password, 10)
    data.users.push({
      id: user.id,
      name: user.name,
      email: user.email.toLowerCase(),
      passwordHash,
      phone: user.phone,
      address: user.address || '',
      city: user.city || 'Bengaluru',
      state: user.state || 'Karnataka',
      country: 'India',
      role: user.role,
      createdAt: new Date().toISOString(),
    })
    changed = true
  }

  await ensure({
    id: 'A-1',
    name: 'Kavya Menon',
    email: 'admin@madhupadma.in',
    password: 'admin123',
    phone: '+91 90000 11111',
    role: 'ROLE_ADMIN',
  })
  await ensure({
    id: 'C-1001',
    name: 'Ananya Rao',
    email: 'ananya@example.com',
    password: 'guest123',
    phone: '+91 98450 12345',
    address: '12 Lavelle Road',
    role: 'ROLE_USER',
  })

  if (changed) db.write(data)
}

function issueTokens(user) {
  const accessToken = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    JWT_SECRET(),
    { expiresIn: ACCESS_TTL },
  )
  const refreshToken = crypto.randomBytes(36).toString('hex')
  const data = db.read()
  const now = new Date()
  data.refreshTokens = data.refreshTokens.filter((t) => !t.revoked && new Date(t.expiresAt) > now)
  data.refreshTokens.push({
    token: refreshToken,
    userId: user.id,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS).toISOString(),
    revoked: false,
  })
  db.write(data)
  return { accessToken, refreshToken, user: toSafeUser(user) }
}

app.get('/health', (_req, res) => res.json({ service: 'auth-service', db: 'auth_db', status: 'ok' }))

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone, address, city, state, country } = req.body || {}
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!name || !String(name).trim() || !email || !emailRegex.test(String(email).trim()) || !password || String(password).length < 6) {
    return res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' })
  }

  const normalized = String(email).trim().toLowerCase()
  const data = db.read()
  if (data.users.some((u) => u.email.toLowerCase() === normalized)) {
    return res.status(409).json({ error: 'An account with this email already exists.' })
  }

  const user = {
    id: `C-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    name: String(name).trim(),
    email: normalized,
    passwordHash: await bcrypt.hash(String(password), 10),
    phone: phone || '',
    address: address || '',
    city: city || '',
    state: state || '',
    country: country || 'India',
    role: 'ROLE_USER',
    createdAt: new Date().toISOString(),
  }
  data.users.push(user)
  db.write(data)

  res.status(201).json(issueTokens(user))
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' })
  }

  const normalized = String(email).trim().toLowerCase()
  const user = db.read().users.find((u) => u.email.toLowerCase() === normalized)
  if (!user) return res.status(401).json({ error: 'Invalid email or password.' })

  const valid = await bcrypt.compare(String(password), user.passwordHash)
  if (!valid) return res.status(401).json({ error: 'Invalid email or password.' })

  res.json(issueTokens(user))
})

app.post('/api/auth/refresh', (req, res) => {
  const { refreshToken } = req.body || {}
  if (!refreshToken) return res.status(400).json({ error: 'refreshToken is required.' })

  const data = db.read()
  const record = data.refreshTokens.find((t) => t.token === refreshToken && !t.revoked)
  if (!record || new Date(record.expiresAt) < new Date()) {
    return res.status(401).json({ error: 'Invalid or expired refresh token.' })
  }
  const user = data.users.find((u) => u.id === record.userId)
  if (!user) return res.status(401).json({ error: 'User no longer exists.' })

  record.revoked = true
  db.write(data)
  res.json(issueTokens(user))
})

app.post('/api/auth/logout', (req, res) => {
  const { refreshToken } = req.body || {}
  if (refreshToken) {
    const data = db.read()
    const record = data.refreshTokens.find((t) => t.token === refreshToken)
    if (record) {
      record.revoked = true
      db.write(data)
    }
  }
  res.json({ ok: true })
})

app.get('/api/users/me', (req, res) => {
  const userId = req.headers['x-user-id']
  if (!userId) return res.status(401).json({ error: 'Missing X-User-Id header.' })
  const user = db.read().users.find((u) => u.id === userId)
  if (!user) return res.status(404).json({ error: 'User not found.' })
  res.json(toSafeUser(user))
})

app.patch('/api/users/me', (req, res) => {
  const userId = req.headers['x-user-id']
  if (!userId) return res.status(401).json({ error: 'Missing X-User-Id header.' })

  const data = db.read()
  const user = data.users.find((u) => u.id === userId)
  if (!user) return res.status(404).json({ error: 'User not found.' })

  const allowed = ['name', 'phone', 'address', 'city', 'state', 'country']
  for (const field of allowed) {
    if (req.body?.[field] !== undefined) user[field] = String(req.body[field])
  }
  db.write(data)
  res.json(toSafeUser(user))
})

seedDefaults().then(() => {
  app.listen(PORT, () => console.log(`[auth-service] listening on http://localhost:${PORT} (DB: auth_db)`))
})
