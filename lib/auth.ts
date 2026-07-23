import { cookies } from 'next/headers'
import crypto from 'crypto'

const COOKIE_NAME = 'er_session'
const SECRET = process.env.CRON_SECRET || 'eventreminder-secret-key-12345'

export function hashPassword(password: string): string {
  const salt = 'er_salt_99'
  return crypto.scryptSync(password, salt, 64).toString('hex')
}

export function signToken(userId: string, email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ userId, email, exp: Date.now() + 7 * 24 * 3600 * 1000 })
  ).toString('base64url')
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifyToken(token: string): { userId: string; email: string } | null {
  try {
    const [payload, sig] = token.split('.')
    if (!payload || !sig) return null
    const expectedSig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url')
    if (sig !== expectedSig) return null
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (data.exp < Date.now()) return null
    return { userId: data.userId, email: data.email }
  } catch {
    return null
  }
}

export async function getCurrentUser(): Promise<{ id: string; email: string } | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value
  if (!token) return null
  const decoded = verifyToken(token)
  if (!decoded) return null
  return { id: decoded.userId, email: decoded.email }
}

export function getSessionCookieName() {
  return COOKIE_NAME
}
