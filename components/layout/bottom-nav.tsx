'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { House, LayoutGrid, Scissors } from 'lucide-react'
import { HoldUnlockHome } from '@/components/admin/hold-unlock-home'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: 'Home', icon: House },
  { href: '/tailoring', label: 'Tailoring', icon: Scissors },
  { href: '/shop', label: 'Shop', icon: LayoutGrid },
]

export function BottomNav() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Mobile navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-background via-background/95 to-transparent px-4 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-5 md:hidden"
    >
      <div className="pointer-events-auto mx-auto flex max-w-xs items-center justify-between gap-0.5 rounded-full bg-foreground p-1 text-background shadow-xl shadow-foreground/25">
        {tabs.map((tab) => {
          const active =
            tab.href === '/'
              ? pathname === '/'
              : pathname === tab.href || pathname.startsWith(`${tab.href}/`)
          const Icon = tab.icon
          const badge = null
          const itemClassName =
            'flex h-10 items-center justify-center gap-1 rounded-full text-[0.75rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background/70'
          const activeItemClassName = active
            ? 'bg-background px-2.5 text-foreground'
            : 'px-2 text-background/70 hover:text-background'
          const itemLabel =
            tab.label

          const content = (
            <>
              <span className="relative">
                <Icon
                  className="size-[17px]"
                  strokeWidth={active ? 2.2 : 1.9}
                  aria-hidden
                />
                {badge && (
                  <span
                    aria-hidden
                    className="absolute -right-2.5 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground"
                  >
                    {badge}
                  </span>
                )}
              </span>
              {active && <span>{tab.label}</span>}
            </>
          )

          if (tab.href === '/') {
            return (
              <HoldUnlockHome
                key={tab.href}
                href={tab.href}
                ariaLabel={itemLabel}
                ariaCurrent={active ? 'page' : undefined}
                className={itemClassName}
                activeClassName={activeItemClassName}
                fillClassName="bg-gradient-to-r from-primary to-brand"
                holdingClassName="text-primary-foreground"
              >
                {content}
              </HoldUnlockHome>
            )
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              aria-label={itemLabel}
              className={cn(itemClassName, activeItemClassName)}
            >
              {content}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
