import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const services = [
  ['auth-service', path.join(__dirname, 'auth-service', 'server.js')],
  ['hotel-service', path.join(__dirname, 'hotel-service', 'server.js')],
  ['booking-service', path.join(__dirname, 'booking-service', 'server.js')],
  ['payment-service', path.join(__dirname, 'payment-service', 'server.js')],
  ['api-gateway', path.join(__dirname, 'api-gateway', 'server.js')],
]

const children = services.map(([name, file]) => {
  const child = spawn(process.execPath, [file], {
    cwd: __dirname,
    stdio: 'inherit',
    env: process.env,
  })
  child.on('exit', (code, signal) => {
    if (signal !== 'SIGINT' && signal !== 'SIGTERM') {
      console.log(`[start-all] ${name} exited (code=${code})`)
    }
  })
  return child
})

const shutdown = () => {
  console.log('\n[start-all] Shutting down all microservices...')
  for (const child of children) {
    try { child.kill('SIGINT') } catch {}
  }
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
