import Image from 'next/image'
import Link from 'next/link'
import { ExternalLink, LogOut } from 'lucide-react'
import { AdminNav } from '@/components/admin/admin-nav'
import { requireAdmin } from '@/lib/admin/session'
import { signOutAdmin } from '@/lib/actions/admin-auth'

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()

  return (
    <div className="relative min-h-dvh">
      <div aria-hidden className="admin-backdrop pointer-events-none absolute inset-x-0 top-0 h-80" />
      <div aria-hidden className="admin-grain pointer-events-none absolute inset-x-0 top-0 h-80" />

      <div className="relative mx-auto w-full max-w-5xl px-4 pb-16 pt-5 md:px-6 md:pt-8">
        <header className="flex items-center justify-between gap-3">
          <Link
            href="/admin26/dashboard"
            className="flex min-w-0 items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-brand)]"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/95 p-1 shadow-[0_14px_30px_-14px_rgba(168,85,247,0.9)] ring-1 ring-white/20">
              <Image
                src="/brand/logo-mark.png"
                alt=""
                width={640}
                height={421}
                priority
                className="h-auto w-full object-contain"
              />
            </span>
            <span className="min-w-0 leading-none">
              <span className="block truncate font-serif text-xl text-[var(--admin-text)]">
                Bint Aliyy
              </span>
              <span className="admin-kicker mt-1 block">Store console</span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="admin-btn admin-btn-ghost admin-btn-sm"
            >
              <ExternalLink className="size-3.5" aria-hidden />
              <span className="sr-only sm:not-sr-only">View store</span>
            </Link>
            <form action={signOutAdmin}>
              <button type="submit" className="admin-btn admin-btn-ghost admin-btn-sm">
                <LogOut className="size-3.5" aria-hidden />
                <span className="sr-only sm:not-sr-only">Sign out</span>
              </button>
            </form>
          </div>
        </header>

        <AdminNav />

        <div className="mt-6 md:mt-8">{children}</div>
      </div>
    </div>
  )
}
