import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'
import { PASSCODE_PATTERN } from '../lib/admin/passcode.ts'

// `pnpm set-passcode` does not inherit the dev server's env, so fill gaps from the
// local env files before deciding what is configured.
function loadLocalEnv() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  for (const file of ['.env.development.local', '.env.local', '.env']) {
    const path = resolve(root, file)
    if (!existsSync(path)) continue
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line)
      if (!match || process.env[match[1]] !== undefined) continue
      process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2')
    }
  }
}

loadLocalEnv()

const args = process.argv.slice(2)
const keepExisting = args.includes('--add')
const rawPasscode = args.find((arg) => !arg.startsWith('--')) ?? process.env.ADMIN_PASSCODE ?? ''
const labelArg = args.find((arg) => arg.startsWith('--label='))
const label = labelArg ? labelArg.slice('--label='.length).trim() || 'Primary passcode' : 'Primary passcode'
const passcode = rawPasscode.trim().toUpperCase()

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !serviceKey) {
  console.error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.')
  process.exit(1)
}

if (!PASSCODE_PATTERN.test(passcode)) {
  console.error('Pass a six-character passcode (letters and numbers), e.g. pnpm set-passcode AB12CD')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } })

async function main() {
  const { data: saved, error } = await supabase
    .from('store_admin_passcodes')
    .insert({
      label,
      passcode,
      is_active: true,
    })
    .select('id')
    .single()

  if (error || !saved) {
    console.error('Could not store the passcode:', error?.message)
    process.exit(1)
  }

  if (!keepExisting) {
    const { error: retireError } = await supabase
      .from('store_admin_passcodes')
      .update({ is_active: false })
      .eq('is_active', true)
      .neq('id', saved.id)

    if (retireError) {
      console.error('Passcode added, but older codes could not be retired:', retireError.message)
      process.exit(1)
    }
  }

  console.log(
    keepExisting
      ? `Added passcode ${saved.id} (${label}). Existing passcodes stay active.`
      : `Saved passcode ${saved.id} (${label}). Older passcodes are now inactive.`,
  )
}

main()
