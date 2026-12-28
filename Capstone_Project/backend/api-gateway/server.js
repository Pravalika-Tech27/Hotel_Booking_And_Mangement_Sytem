import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../shared/store.js'

const app = express()
const PORT = Number(process.env.GATEWAY_PORT || 8080)
const CORS_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)
if (!CORS_ORIGINS.includes('http://127.0.0.1:3000')) {
  CORS_ORIGINS.push('http://127.0.0.1:3000')
}

app.use(cors({
  origin: CORS_ORIGINS,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Authorization', 'X-User-Id', 'X-User-Role'],
}))
app.use(express.json({ limit: '2mb' }))

const ROUTES = [
  { prefixes: ['/api/auth', '/api/users'], url: process.env.AUTH_SERVICE_URL || 'http://localhost:8081' },
  { prefixes: ['/api/hotels', '/api/offers', '/api/admin/hotels'], url: process.env.HOTEL_SERVICE_URL || 'http://localhost:8082' },
  { prefixes: ['/api/bookings', '/api/admin/bookings', '/api/admin/overview'], url: process.env.BOOKING_SERVICE_URL || 'http://localhost:8083' },
  { prefixes: ['/api/payments', '/api/admin/payments'], url: process.env.PAYMENT_SERVICE_URL || 'http://localhost:8084' },
]

function isPublicRoute(pathname, method) {
  if (pathname.startsWith('/api/auth/')) return true
  if (method === 'GET' && (pathname.startsWith('/api/hotels') || pathname.startsWith('/api/offers'))) {
    return true
  }
  return false
}

app.get('/health', async (_req, res) => {
  const checks = await Promise.all(
    ROUTES.map(async (r) => {
      try {
        const resp = await fetch(`${r.url}/health`, { signal: AbortSignal.timeout(1500) })
        return { url: r.url, status: resp.ok ? 'up' : 'degraded' }
      } catch {
        return { url: r.url, status: 'down' }
      }
    }),
  )
  res.json({ service: 'api-gateway', port: PORT, status: 'ok', downstreams: checks })
})

app.use('/api', async (req, res) => {
  const pathname = req.originalUrl.split('?')[0]

  // Never expose service-to-service internal endpoints publicly
  if (pathname.includes('/internal/')) {
    return res.status(403).json({ error: 'Forbidden: internal endpoint' })
  }

  const target = ROUTES.find((r) =>
    r.prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`)),
  )
  if (!target) {
    return res.status(404).json({ error: `No service route configured for ${pathname}` })
  }

  // Always strip client-supplied identity headers to prevent spoofing
  const hasBody = !['GET', 'HEAD'].includes(req.method) && req.body !== undefined
  const headers = hasBody ? { 'content-type': 'application/json' } : {}

  if (!isPublicRoute(pathname, req.method)) {
    const authHeader = req.headers.authorization || ''
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: missing Bearer token' })
    }
    try {
      const payload = jwt.verify(authHeader.slice(7), JWT_SECRET())
      if (pathname.startsWith('/api/admin/') && payload.role !== 'ROLE_ADMIN') {
        return res.status(403).json({ error: 'Forbidden: ROLE_ADMIN required' })
      }
      headers['X-User-Id'] = String(payload.sub)
      headers['X-User-Role'] = String(payload.role)
    } catch {
      return res.status(401).json({ error: 'Unauthorized: invalid or expired JWT' })
    }
  }

  try {
    const upstream = await fetch(`${target.url}${req.originalUrl}`, {
      method: req.method,
      headers,
      body: hasBody ? JSON.stringify(req.body) : undefined,
      signal: AbortSignal.timeout(8000),
    })

    const contentType = upstream.headers.get('content-type') || 'application/json'
    const text = await upstream.text()
    res.status(upstream.status).type(contentType).send(text)
  } catch (err) {
    console.error(`[api-gateway] Error proxying ${req.method} ${req.originalUrl}:`, err.message)
    res.status(502).json({ error: 'Bad Gateway: downstream service unavailable' })
  }
})

app.listen(PORT, () => {
  console.log(`[api-gateway] listening on http://localhost:${PORT} (CORS: ${CORS_ORIGINS.join(', ')})`)
})
