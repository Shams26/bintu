import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, LockKeyhole } from 'lucide-react'
import { PasscodeForm } from '@/components/admin/passcode-form'
import { isAdminAuthenticated } from '@/lib/admin/session'

export default async function AdminEntryPage() {
  if (await isAdminAuthenticated()) {
    redirect('/admin26/dashboard')
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10">
      <div aria-hidden className="admin-backdrop pointer-events-none absolute inset-0" />
      <div aria-hidden className="admin-grain pointer-events-none absolute inset-0" />

      <div className="relative w-full max-w-sm">
        <div className="admin-surface px-5 pb-7 pt-8 md:px-7">
          <div className="flex flex-col items-center text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/95 p-1.5 shadow-[0_18px_40px_-18px_rgba(168,85,247,0.9)] ring-1 ring-white/20">
              <Image
                src="/brand/logo-mark.png"
                alt=""
                width={640}
                height={421}
                priority
                className="h-auto w-full object-contain"
              />
            </span>
            <p className="admin-kicker mt-5">Bint Aliyy Enterprise</p>
            <h1 className="mt-1.5 font-serif text-[2rem] leading-none text-[var(--admin-text)]">
              Store console
            </h1>
            <p className="mt-3 max-w-[17rem] text-pretty text-[0.8125rem] leading-relaxed text-[var(--admin-muted)]">
              A private control room for orders, requests and the catalogue.
              Staff passcode required.
            </p>
          </div>

          <div className="mt-6">
            <PasscodeForm autoFocus />
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-[0.6875rem] text-[var(--admin-muted)]">
            <LockKeyhole className="size-3.5" aria-hidden />
            <span>Six characters, letters and numbers. Locks after five wrong tries.</span>
          </div>
        </div>

        <Link
          href="/"
          className="mx-auto mt-5 flex w-fit items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[var(--admin-muted)] transition hover:text-[var(--admin-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-brand)]"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          Back to the store
        </Link>
      </div>
    </main>
  )
}
