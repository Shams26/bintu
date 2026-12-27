'use client'

import { useActionState, useEffect } from 'react'
import { toast } from 'sonner'
import { saveSettings, type ActionState } from '@/lib/actions/admin-store'
import type { StoreSettings } from '@/lib/settings'

const initialState: ActionState = { status: 'idle' }

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const [state, formAction, pending] = useActionState(saveSettings, initialState)

  useEffect(() => {
    if (state.status === 'success' && state.message) toast.success(state.message)
    if (state.status === 'error' && state.message) toast.error(state.message)
  }, [state])

  return (
    <form action={formAction} className="admin-surface p-4 md:p-5">
      <h2 className="text-sm font-bold text-[var(--admin-text)]">Bank transfer details</h2>
      <p className="mt-1 text-xs leading-relaxed text-[var(--admin-muted)]">
        These appear to customers the moment they place an order. Leave them blank
        and the confirmation simply promises a call with the details instead.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="bank_name" className="admin-field-label">
            Bank name
          </label>
          <input
            id="bank_name"
            name="bank_name"
            type="text"
            defaultValue={settings.bank_name}
            maxLength={160}
            placeholder="e.g. Guaranty Trust Bank"
            className="admin-field"
          />
        </div>
        <div>
          <label htmlFor="bank_account_name" className="admin-field-label">
            Account name
          </label>
          <input
            id="bank_account_name"
            name="bank_account_name"
            type="text"
            defaultValue={settings.bank_account_name}
            maxLength={160}
            placeholder="e.g. Bint Aliyy Enterprise"
            className="admin-field"
          />
        </div>
        <div>
          <label htmlFor="bank_account_number" className="admin-field-label">
            Account number
          </label>
          <input
            id="bank_account_number"
            name="bank_account_number"
            type="text"
            inputMode="numeric"
            defaultValue={settings.bank_account_number}
            maxLength={160}
            placeholder="10 digits"
            className="admin-field"
          />
        </div>
        <div>
          <label htmlFor="support_phone" className="admin-field-label">
            Support phone
          </label>
          <input
            id="support_phone"
            name="support_phone"
            type="tel"
            inputMode="tel"
            defaultValue={settings.support_phone}
            maxLength={24}
            placeholder="e.g. 0803 000 0000"
            className="admin-field"
          />
        </div>
      </div>

      {state.status === 'error' && state.message ? (
        <p role="alert" className="mt-4 text-sm leading-snug text-[#ffb9a8]">
          {state.message}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className="admin-btn mt-5 w-full sm:w-auto sm:px-6">
        {pending ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  )
}
