import { createHmac, timingSafeEqual } from 'node:crypto'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminSecret } from './passcode'

export { adminSecret }

const COOKIE_NAME = 'bint_admin_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 8

// The preview runs inside a cross-site iframe, so the session cookie must be
// SameSite=None + Secure to be stored and sent at all. Localhost is treated as
// a secure context by browsers, so this also works during local testing.
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'none',
  secure: true,
  path: '/',
} as const

function sign(expires: number, secret: string): string {
  return createHmac('sha256', secret).update(`admin:${expires}`).digest('hex')
}

export function createSessionToken(): string | null {
  const secret = adminSecret()
  if (!secret) return null
  const expires = Date.now() + SESSION_TTL_MS
  return `${expires}.${sign(expires, secret)}`
}

function isValidToken(token: string | undefined): boolean {
  const secret = adminSecret()
  if (!token || !secret) return false

  const [expiresRaw, signature] = token.split('.')
  const expires = Number(expiresRaw)
  if (!Number.isFinite(expires) || expires < Date.now()) return false
  if (!signature) return false

  const expected = sign(expires, secret)
  if (signature.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
}

export async function setAdminSession(): Promise<boolean> {
  const token = createSessionToken()
  if (!token) return false

  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, {
    ...COOKIE_OPTIONS,
    maxAge: SESSION_TTL_MS / 1000,
  })
  return true
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, '', {
    ...COOKIE_OPTIONS,
    maxAge: 0,
  })
}

export const isAdminAuthenticated = cache(async (): Promise<boolean> => {
  const cookieStore = await cookies()
  return isValidToken(cookieStore.get(COOKIE_NAME)?.value)
})

/** Guards every admin page and every admin mutation. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdminAuthenticated())) {
    redirect('/admin26')
  }
}
