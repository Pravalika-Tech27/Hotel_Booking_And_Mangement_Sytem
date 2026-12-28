import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_DIR = path.resolve(__dirname, '..', 'databases')

/**
 * Isolated per-service JSON database helper (used when DB_MODE=local).
 * Each microservice gets its own file: databases/<dbName>.json
 */
export function createLocalDb(dbName, defaultData) {
  fs.mkdirSync(DB_DIR, { recursive: true })
  const filePath = path.join(DB_DIR, `${dbName}.json`)

  function read() {
    if (!fs.existsSync(filePath)) {
      const initial = structuredClone(defaultData)
      write(initial)
      return initial
    }
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'))
    } catch {
      const fallback = structuredClone(defaultData)
      write(fallback)
      return fallback
    }
  }

  function write(data) {
    const tmp = `${filePath}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8')
    fs.renameSync(tmp, filePath)
  }

  return { filePath, read, write }
}

/**
 * Returns a shared env config value loaded from backend/.env.
 */
export const INTERNAL_KEY = () => process.env.INTERNAL_SERVICE_KEY || 'madhupadma-internal-key-2026'
export const JWT_SECRET = () => process.env.JWT_SECRET || 'madhupadma-capstone-super-secret-jwt-key-2026'
export const DB_MODE = () => (process.env.DB_MODE || 'local').toLowerCase()
