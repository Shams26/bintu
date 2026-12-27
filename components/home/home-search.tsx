import Link from 'next/link'
import { Search, SlidersHorizontal } from 'lucide-react'
import { iconButton } from '@/lib/ui'

export function HomeSearch() {
  return (
    <div className="mb-2.5 flex items-center gap-2 md:hidden">
      <Link
        href="/search"
        className="flex h-11 flex-1 items-center gap-2 rounded-full bg-card px-3.5 text-[0.75rem] text-muted-foreground shadow-sm ring-1 ring-border/50 transition hover:bg-card/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Search className="size-3.5" strokeWidth={2} aria-hidden />
        <span>Search...</span>
      </Link>
      <Link href="/shop" aria-label="Browse all products" className={iconButton}>
        <SlidersHorizontal className="size-4" strokeWidth={2} aria-hidden />
      </Link>
    </div>
  )
}
