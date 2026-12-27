'use server'

import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'

export type RequestKind = 'tailoring' | 'custom' | 'question'

export interface TailoringRequestInput {
  kind: RequestKind
  customerName: string
  customerPhone: string
  style?: string
  fabric?: string
  measurements?: string
  notes?: string
}

export interface TailoringRequestResult {
  ok: boolean
  message?: string
}

const KINDS: RequestKind[] = ['tailoring', 'custom', 'question']

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export async function submitTailoringRequest(
  input: TailoringRequestInput,
): Promise<TailoringRequestResult> {
  const kind = KINDS.includes(input?.kind) ? input.kind : 'tailoring'
  const customerName = clean(input?.customerName, 80)
  const customerPhone = clean(input?.customerPhone, 24)
  const style = clean(input?.style, 160)
  const fabric = clean(input?.fabric, 160)
  const measurements = clean(input?.measurements, 800)
  const notes = clean(input?.notes, 1000)

  if (customerName.length < 2) {
    return { ok: false, message: 'Please tell us who the request is for.' }
  }
  if (!/^[0-9+()\-\s]{7,20}$/.test(customerPhone)) {
    return { ok: false, message: 'Please enter a valid phone number we can call.' }
  }
  if (!style && !fabric && !measurements && !notes) {
    return {
      ok: false,
      message: 'Add a style, a fabric, your measurements or a short note.',
    }
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from('store_requests').insert({
    kind,
    customer_name: customerName,
    customer_phone: customerPhone,
    style: style || null,
    fabric: fabric || null,
    measurements: measurements || null,
    notes: notes || null,
    status: 'new',
  })

  if (error) {
    console.error('[requests] Could not save tailoring request:', error.message)
    return { ok: false, message: 'We could not send that request. Please try again.' }
  }

  revalidatePath('/admin26/dashboard')
  revalidatePath('/admin26/requests')

  return { ok: true }
}
