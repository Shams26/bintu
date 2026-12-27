'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Search } from 'lucide-react'
import { HoldUnlockHome } from '@/components/admin/hold-unlock-home'
import { iconButton } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { BagLink } from './bag-link'

const links = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/tailoring', label: 'Tailoring' },
]

export function DesktopHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 hidden border-b border-border/60 bg-background/85 backdrop-blur-md md:block">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-3 px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Bint Aliyy Enterprise home"
          className="flex shrink-0 items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <Image
            src="/brand/logo-mark.png"
            alt=""
            width={640}
            height={421}
            priority
            className="h-10 w-auto rounded-2xl shadow-sm ring-1 ring-primary/15"
          />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-2xl leading-none">Bint Aliyy</span>
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.32em] text-muted-foreground">
              Enterprise · Ilorin
            </span>
          </span>
        </Link>
        <nav aria-label="Primary" className="mx-auto flex items-center gap-0.5">
          {links.map((link) => {
            const hasQuery = link.href.includes('?')
            const active = hasQuery
              ? false
              : link.href === '/'
                ? pathname === '/'
                : pathname === link.href || pathname.startsWith(`${link.href}/`)
            const linkClassName =
              'rounded-full px-3 py-1.5 text-[0.8125rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

            if (link.href === '/') {
              return (
                <HoldUnlockHome
                  key={link.href}
                  href={link.href}
                  ariaCurrent={active ? 'page' : undefined}
                  ariaLabel="Home"
                  className={linkClassName}
                  activeClassName={
                    active
                      ? 'bg-card text-foreground shadow-sm ring-1 ring-border/60'
                      : 'text-muted-foreground hover:text-foreground'
                  }
                  fillClassName="bg-gradient-to-r from-primary to-brand"
                  holdingClassName="text-primary-foreground shadow-sm"
                >
                  {link.label}
                </HoldUnlockHome>
              )
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  linkClassName,
                  active
                    ? 'bg-card text-foreground shadow-sm ring-1 ring-border/60'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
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
