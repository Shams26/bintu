'use client'

import { useActionState, useEffect, useId } from 'react'
import { toast } from 'sonner'
import type { ActionState } from '@/lib/actions/admin-store'

type StatusAction = (state: ActionState, formData: FormData) => Promise<ActionState>

const initialState: ActionState = { status: 'idle' }

export function StatusForm({
  action,
  hidden,
  value,
  options,
  label,
}: {
  action: StatusAction
  hidden: Record<string, string>
  value: string
  options: { value: string; label: string }[]
  label: string
}) {
  const [state, formAction, pending] = useActionState(action, initialState)
  const selectId = useId()

  useEffect(() => {
    if (state.status === 'success' && state.message) toast.success(state.message)
    if (state.status === 'error' && state.message) toast.error(state.message)
  }, [state])

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      {Object.entries(hidden).map(([key, entryValue]) => (
        <input key={key} type="hidden" name={key} value={entryValue} />
      ))}
      <label htmlFor={selectId} className="sr-only">
        {label}
      </label>
      <select
        id={selectId}
        name="status"
        defaultValue={value}
        className="admin-field admin-field-sm w-auto min-w-[7.5rem] capitalize"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button type="submit" disabled={pending} className="admin-btn admin-btn-sm">
        {pending ? 'Saving…' : 'Update'}
      </button>
    </form>
  )
}
