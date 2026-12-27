'use client'

import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '@/components/providers/cart-provider'
import { cn } from '@/lib/utils'

export function BagLink({ className }: { className?: string }) {
  const { itemCount, hydrated } = useCart()
  const showBadge = hydrated && itemCount > 0

  return (
    <Link
      href="/bag"
      aria-label={
        showBadge ? `Shopping bag, ${itemCount} items` : 'Shopping bag'
      }
      className={cn(
        'relative grid size-11 shrink-0 place-items-center rounded-full bg-card text-foreground shadow-sm ring-1 ring-border/60 transition hover:bg-secondary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      <ShoppingBag className="size-5" strokeWidth={1.9} aria-hidden />
      {showBadge && (
        <span
          aria-hidden
          className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold leading-none text-primary-foreground ring-2 ring-background"
        >
          {itemCount > 99 ? '99+' : itemCount}
        </span>
      )}
    </Link>
  )
}
