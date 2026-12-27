import { cache } from 'react'
import { createAdminClient } from '@/lib/supabase/admin'

/** Keys the console may edit. The admin passcode is deliberately excluded. */
export const EDITABLE_SETTING_KEYS = [
  'bank_name',
  'bank_account_name',
  'bank_account_number',
  'support_phone',
] as const

export type EditableSettingKey = (typeof EDITABLE_SETTING_KEYS)[number]

export type StoreSettings = Record<EditableSettingKey, string>

const EMPTY_SETTINGS: StoreSettings = {
  bank_name: '',
  bank_account_name: '',
  bank_account_number: '',
  support_phone: '',
}

export const getStoreSettings = cache(async (): Promise<StoreSettings> => {
  try {
    const supabase = createAdminClient()
    const { data: legacy, error: legacyError } = await supabase
      .from('store_settings')
      .select('key,value')
      .in('key', [...EDITABLE_SETTING_KEYS])

    if (legacyError) throw legacyError

    const settings = { ...EMPTY_SETTINGS }
    for (const row of legacy ?? []) {
      if (row.key === 'support_phone') settings.support_phone = row.value ?? ''
      if (row.key === 'bank_name') settings.bank_name = row.value ?? ''
      if (row.key === 'bank_account_name') settings.bank_account_name = row.value ?? ''
      if (row.key === 'bank_account_number') settings.bank_account_number = row.value ?? ''
    }
    return settings
  } catch (error) {
    console.error('[settings] Falling back to empty store settings:', error)
    return EMPTY_SETTINGS
  }
})
