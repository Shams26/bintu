import Link from 'next/link'
import { pillOutline, pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'

export default function AuthErrorPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-16 text-center md:py-24">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        Sign-in link
      </p>
      <h1 className="mt-2 text-balance font-serif text-4xl leading-[1.05] md:text-5xl">
        That link didn&apos;t work.
      </h1>
      <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">
        The confirmation link has expired or was already used. Request a new one
        and try again.
      </p>
      <div className="mt-6 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
        <Link href="/" className={cn(pillPrimary, 'h-12 px-6')}>
          Back to home
        </Link>
        <Link href="/shop" className={cn(pillOutline, 'h-12 px-6')}>
          Browse the shop
        </Link>
      </div>
    </div>
  )
}
