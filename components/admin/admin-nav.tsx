'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Inbox, LayoutDashboard, Package, Scissors, Settings, SlidersHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

const items = [
  { href: '/admin26/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin26/products', label: 'Products', icon: Package },
  { href: '/admin26/orders', label: 'Orders', icon: Inbox },
  { href: '/admin26/requests', label: 'Requests', icon: Scissors },
  { href: '/admin26/settings', label: 'Settings', icon: Settings },
  { href: '/admin26/catalogue', label: 'Catalogue setup', icon: SlidersHorizontal },
]

export function AdminNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Console sections" className="mt-5 flex flex-wrap gap-1.5">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
        const Icon = item.icon

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-brand)]',
              active
                ? 'border-[var(--admin-line-strong)] bg-[linear-gradient(135deg,rgba(168,85,247,0.38),rgba(106,27,142,0.22))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                : 'border-transparent text-[var(--admin-muted)] hover:border-[var(--admin-line)] hover:text-[var(--admin-text)]',
            )}
          >
            <Icon className="size-3.5" aria-hidden />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
