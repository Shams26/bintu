import { LockKeyhole } from 'lucide-react'
import { PageHeading } from '@/components/admin/admin-ui'
import { SettingsForm } from '@/components/admin/settings-form'
import { getStoreSettings } from '@/lib/settings'

const securityNotes = [
  { term: 'Stored as', detail: 'Plain six-character passcode in the store_admin_passcodes table' },
  { term: 'Format', detail: 'Six letters or numbers, entered in capitals' },
  { term: 'Lockout', detail: 'Five wrong tries lock that device out for ten minutes' },
  { term: 'Session', detail: 'Signed, HTTP-only cookie that expires after eight hours' },
]

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings()

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeading
        kicker="Settings"
        title="Store details"
        description="Payment details shown at checkout, and how the admin passcode is kept safe."
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
        <SettingsForm settings={settings} />

        <section className="admin-surface p-4 md:p-5" aria-labelledby="passcode-heading">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-[var(--admin-line-strong)] bg-[linear-gradient(140deg,rgba(168,85,247,0.35),rgba(106,27,142,0.15))] text-[var(--admin-brand)]">
              <LockKeyhole className="size-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 id="passcode-heading" className="text-sm font-bold text-[var(--admin-text)]">
                Admin passcode
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--admin-muted)]">
                The passcode lives in the database as a plain six-character value.
                Add or rotate codes from the database only.
              </p>
            </div>
          </div>

          <dl className="mt-4 flex flex-col gap-3">
            {securityNotes.map((note) => (
              <div key={note.term} className="border-t border-[var(--admin-line)] pt-3 first:border-t-0 first:pt-0">
                <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-[var(--admin-muted)]">
                  {note.term}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[var(--admin-text)]">
                  {note.detail}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 rounded-xl border border-[var(--admin-line)] bg-white/[0.02] px-3 py-2.5 text-xs leading-relaxed text-[var(--admin-muted)]">
            Each active code is one row in{' '}
            <code className="font-mono text-[var(--admin-text)]">store_admin_passcodes</code>. Rotate
            with <code className="font-mono text-[var(--admin-text)]">pnpm set-passcode ABC123</code>,
            which saves the code directly and retires the old rows. Add{' '}
            <code className="font-mono text-[var(--admin-text)]">--add</code> to keep existing codes
            active. Existing sessions stay valid until they expire.
          </p>
        </section>
      </div>
    </div>
  )
}
