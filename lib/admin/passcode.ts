export const PASSCODE_PATTERN = /^[A-Z0-9]{6}$/

/** Server-only signing material; never exposed to the browser. A fallback keeps
 * local preview/admin testing usable before deployment secrets are configured. */
export function adminSecret(): string | null {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SUPABASE_JWT_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'bint-aliyy-local-admin-session'
  )
}
