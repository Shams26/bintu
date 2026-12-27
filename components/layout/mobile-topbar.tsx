'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MapPin, Search } from 'lucide-react'
import { iconButton } from '@/lib/ui'
import { BagLink } from './bag-link'

export function MobileTopBar({ variant }: { variant: 'home' | 'compact' }) {
  const pathname = usePathname()
  if (variant === 'home') {
    return (
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-2 px-4 pb-1 pt-2.5">
          <Link
            href="/"
            aria-label="Bint Aliyy Enterprise home"
            className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-card shadow-sm ring-1 ring-border/60 transition hover:bg-secondary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Image
              src="/brand/logo-mark.png"
              alt="Bint Aliyy Enterprise"
              width={640}
              height={421}
              priority
              className="h-full w-full rounded-full object-cover"
            />
          </Link>
          <div className="min-w-0 text-center">
            <p className="text-[9px] leading-tight text-muted-foreground">Your location</p>
            <p className="flex items-center justify-center gap-1 text-[0.75rem] font-semibold leading-tight">
              <MapPin className="size-3 text-primary" aria-hidden />
              Ilorin, Nigeria
            </p>
          </div>
          <BagLink />
        </div>
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/90 backdrop-blur md:hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-2">
        <Link
          href="/"
          aria-label="Bint Aliyy Enterprise home"
          className="flex min-w-0 items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <Image
            src="/brand/logo-mark.png"
            alt=""
            width={640}
            height={421}
            priority
            className="h-9 w-auto shrink-0 rounded-xl shadow-sm ring-1 ring-primary/15"
          />
          <span className="flex min-w-0 flex-col leading-none">
            <span className="truncate font-serif text-lg leading-none">Bint Aliyy</span>
            <span className="mt-0.5 truncate text-[9px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">
              Enterprise
            </span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {pathname !== '/shop' ? (
            <Link href="/search" aria-label="Search the catalogue" className={iconButton}>
              <Search className="size-5" strokeWidth={1.9} aria-hidden />
            </Link>
          ) : null}
          <BagLink />
        </div>
      </div>
    </header>
  )
}
