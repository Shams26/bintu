'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, LoaderCircle, LockKeyhole, ShieldAlert } from 'lucide-react'
import { unlockAdmin, type UnlockState } from '@/lib/actions/admin-auth'

const initialState: UnlockState = { status: 'idle' }

export function PasscodeForm({
  onUnlocked,
  autoFocus = false,
}: {
  onUnlocked?: () => void
  autoFocus?: boolean
}) {
  const router = useRouter()
  const [state, formAction, pending] = useActionState(unlockAdmin, initialState)
  const [code, setCode] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  useEffect(() => {
    if (state.status !== 'success') return
    onUnlocked?.()
    router.replace('/admin26/dashboard')
  }, [state, onUnlocked, router])

  const hasError = state.status === 'error'

  return (
    <form action={formAction} className="flex flex-col gap-3.5" noValidate>
      <div>
        <label htmlFor="admin-passcode" className="admin-field-label">
          Admin passcode
        </label>
        <input
          ref={inputRef}
          id="admin-passcode"
          name="passcode"
          value={code}
          onChange={(event) => {
            const next = event.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
            setCode(next.slice(0, 6))
          }}
          type="text"
          placeholder="••••••"
          maxLength={6}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="go"
          aria-invalid={hasError}
          aria-describedby={hasError ? 'admin-passcode-error' : undefined}
          className="admin-code-input"
        />
      </div>

      {hasError && state.message ? (
        <p
          id="admin-passcode-error"
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-[rgba(240,96,63,0.35)] bg-[rgba(240,96,63,0.12)] px-3.5 py-2.5 text-[0.8125rem] leading-snug text-[#ffb9a8]"
        >
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{state.message}</span>
        </p>
      ) : null}

      <button
        type="submit"
        className="admin-btn admin-btn-lg w-full"
        disabled={pending || code.length !== 6}
      >
        {pending ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
        ) : (
          <LockKeyhole className="size-4" aria-hidden />
        )}
        {pending ? 'Checking passcode' : 'Unlock console'}
        {!pending ? <ArrowRight className="size-4" aria-hidden /> : null}
      </button>
    </form>
  )
}
