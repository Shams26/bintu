import Link from 'next/link'
import { pillOutline, pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-14 text-center md:py-20">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        Error 404
      </p>
      <h1 className="mt-2 text-balance font-serif text-3xl leading-[1.05] md:text-4xl">
        Lost in the fold.
      </h1>
      <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">
        That page isn&apos;t in our catalogue. Let&apos;s get you back to the
        fabrics.
      </p>
      <div className="mt-5 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
        <Link href="/" className={cn(pillPrimary, 'h-11 px-5')}>
          Back to home
        </Link>
        <Link href="/shop" className={cn(pillOutline, 'h-11 px-5')}>
          Browse the shop
        </Link>
      </div>
    </div>
  )
}
