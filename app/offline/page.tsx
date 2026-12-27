import type { Metadata } from 'next'
import Link from 'next/link'
import { WifiOff } from 'lucide-react'
import { pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'You are offline',
  description: 'Bint Aliyy Enterprise offline fallback.',
  robots: { index: false },
}

export default function OfflinePage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-14 text-center md:py-20">
      <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary">
        <WifiOff className="size-6" aria-hidden />
      </span>
      <h1 className="mt-4 text-balance font-serif text-3xl leading-[1.05]">
        You&apos;re offline
      </h1>
      <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">
        Check your connection and try again. Pages you visited recently may
        still be available from this device.
      </p>
      <Link href="/" className={cn(pillPrimary, 'mt-5 h-11 px-5')}>
        Try the home page
      </Link>
    </div>
  )
}
