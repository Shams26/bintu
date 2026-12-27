'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  shopSortOptions,
  type DepartmentSlug,
  type ShopSort,
} from '@/lib/catalog'
import { cn } from '@/lib/utils'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

export function ShopControls({
  department,
  sort,
  count,
}: {
  department: DepartmentSlug | 'all'
  sort: ShopSort
  count: number
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()

  const navigate = (next: { department?: DepartmentSlug | 'all'; sort?: ShopSort }) => {
    const params = new URLSearchParams()
    const nextDepartment = next.department ?? department
    const nextSort = next.sort ?? sort
    if (nextDepartment !== 'all') params.set('department', nextDepartment)
    if (nextSort !== 'featured') params.set('sort', nextSort)
    const query = params.toString()
    startTransition(() => {
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
    })
  }

  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
        pending && 'opacity-60 transition-opacity',
      )}
    >
      <div
        role="group"
        aria-label="Filter by department"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:px-0"
      >
        {[
          { slug: 'all' as const, name: 'All' },
          { slug: 'fabric' as const, name: 'Fabrics' },
          { slug: 'Items' as const, name: 'Islamic Items' },
          { slug: 'ready-made' as const, name: 'Ready-Made Wears' },
        ].map((item) => {
          const active = item.slug === department
          return (
            <button
              key={item.slug}
              type="button"
              aria-pressed={active}
              onClick={() => navigate({ department: item.slug })}
              className={cn(
                'h-9 shrink-0 rounded-full px-3 text-[0.75rem] font-semibold transition-colors md:px-3.5 md:text-[0.8125rem]',
                active
                  ? 'bg-foreground text-background'
                  : 'bg-card text-muted-foreground ring-1 ring-border/60 hover:text-foreground',
                focusRing,
              )}
            >
              {item.name}
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <p className="text-[0.75rem] text-muted-foreground md:text-[0.8125rem]" aria-live="polite">
          {count} {count === 1 ? 'product' : 'products'}
        </p>
        <label className="relative flex h-9 items-center rounded-full bg-card pl-3 text-[0.75rem] font-semibold shadow-sm ring-1 ring-border/60 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring md:pl-3.5 md:text-[0.8125rem]">
          <span className="sr-only">Sort products by</span>
          <select
            value={sort}
            onChange={(event) => navigate({ sort: event.target.value as ShopSort })}
            className="h-full cursor-pointer appearance-none rounded-full bg-transparent pr-8 text-[0.75rem] font-semibold outline-none md:text-[0.8125rem]"
          >
            {shopSortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 size-4 text-muted-foreground"
            aria-hidden
          />
        </label>
      </div>
    </div>
  )
}
