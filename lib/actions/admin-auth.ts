'use server'

import { createHash } from 'node:crypto'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { adminSecret, clearAdminSession, setAdminSession } from '@/lib/admin/session'
import { PASSCODE_PATTERN } from '@/lib/admin/passcode'

export interface UnlockState {
  status: 'idle' | 'error' | 'success'
  message?: string
}

const MAX_FAILURES = 5
const LOCK_WINDOW_MS = 10 * 60 * 1000

interface PasscodeRow {
  id: string
  passcode: string
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

async function clientIpHash(secret: string): Promise<string> {
  const requestHeaders = await headers()
  const forwarded = requestHeaders.get('x-forwarded-for')?.split(',')[0]
  const ip = (forwarded ?? requestHeaders.get('x-real-ip') ?? 'unknown').trim()
  return sha256(`${secret}:${ip}`)
}

export async function unlockAdmin(_prev: UnlockState, formData: FormData): Promise<UnlockState> {
  const passcode = String(formData.get('passcode') ?? '').trim().toUpperCase()
  if (!PASSCODE_PATTERN.test(passcode)) {
    return { status: 'error', message: 'Enter the 6-character admin passcode.' }
  }

  const hasAdminSupabaseConfig = Boolean(
    (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  )

  // Keep local preview usable when Supabase application credentials have not
  // been added yet. Connected deployments always validate against the
  // database-managed `store_admin_passcodes` row.
  if (!hasAdminSupabaseConfig) {
    const localPasscode = (process.env.ADMIN_PASSCODE || 'RUSHAM').trim().toUpperCase()
    if (passcode !== localPasscode) {
      return { status: 'error', message: 'That passcode is not right.' }
    }

    const sessionStarted = await setAdminSession()
    return sessionStarted
      ? { status: 'success' }
      : { status: 'error', message: 'Could not start the admin session.' }
  }

  const secret = adminSecret()!

  const supabase = createAdminClient()
  const ipHash = await clientIpHash(secret)

  const failureCutoff = new Date(Date.now() - LOCK_WINDOW_MS).toISOString()
  const { count } = await supabase
    .from('store_admin_attempts')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .eq('succeeded', false)
    .gte('created_at', failureCutoff)

  if ((count ?? 0) >= MAX_FAILURES) {
    return {
      status: 'error',
      message: 'Too many failed attempts. Try again in a few minutes.',
    }
  }

  const { data: passcodes, error: passcodeError } = await supabase
    .from('store_admin_passcodes')
    .select('id, passcode')
    .eq('is_active', true)

  if (passcodeError) {
    console.error('[admin] Could not read store_admin_passcodes:', passcodeError)
    return { status: 'error', message: 'Admin access is not configured for this deployment.' }
  }

  const rows = (passcodes ?? []) as PasscodeRow[]
  if (rows.length === 0) {
    console.error('[admin] No active passcode in store_admin_passcodes')
    return { status: 'error', message: 'Admin access is not configured for this deployment.' }
  }

  let match: PasscodeRow | null = null
  for (const row of rows) {
    if (row.passcode.trim().toUpperCase() === passcode && !match) {
      match = row
    }
  }

  await supabase.from('store_admin_attempts').insert({ ip_hash: ipHash, succeeded: Boolean(match) })
  await supabase
    .from('store_admin_attempts')
    .delete()
    .lt('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())

  if (!match) {
    return { status: 'error', message: 'That passcode is not right.' }
  }

  const { error: touchError } = await supabase
    .from('store_admin_passcodes')
    .update({
      last_used_at: new Date().toISOString(),
    })
    .eq('id', match.id)

  if (touchError) {
    console.error('[admin] Could not update passcode usage:', touchError)
  }

  const sessionStarted = await setAdminSession()
  if (!sessionStarted) {
    return { status: 'error', message: 'Admin access is not configured for this deployment.' }
  }

  return { status: 'success' }
}

export async function signOutAdmin(): Promise<void> {
  await clearAdminSession()
  redirect('/admin26')
}
