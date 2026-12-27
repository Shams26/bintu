'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { getFeaturedProducts, searchProducts, type Product } from '@/lib/catalog'
import { ProductGrid, ProductRail } from '@/components/product/product-collection'
import { SectionHeading } from '@/components/section-heading'
import { eyebrow, pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'

const quickSearches = ['Velvet', 'Linen', 'Crepe', 'Cotton', 'Sewing']

export function SearchView({
  catalogue,
  initialQuery = '',
}: {
  catalogue: Product[]
  initialQuery?: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const trimmed = query.trim()
  const results = useMemo(() => searchProducts(trimmed, catalogue), [trimmed, catalogue])
  const trending = useMemo(() => getFeaturedProducts(4, catalogue), [catalogue])

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-4 pt-3 md:px-6 md:pt-6 lg:px-8">
      <header className="mb-3 md:mb-5">
        <p className={eyebrow}>Search</p>
        <h1 className="mt-0.5 font-serif text-[1.375rem] leading-none md:text-4xl">
          Find your fabric
        </h1>
      </header>

      <div className="flex h-11 items-center gap-2 rounded-full bg-card px-3.5 shadow-sm ring-1 ring-border/60 focus-within:ring-2 focus-within:ring-ring">
        <Search className="size-[18px] shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search velvet, linen, supplies..."
          aria-label="Search the catalogue"
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-foreground transition hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>

      {trimmed === '' ? (
        <>
          <div className="mt-4">
            <p className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground md:text-[11px] md:tracking-[0.18em]">
              Popular right now
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5 md:mt-2.5 md:gap-2">
              {quickSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="h-8 rounded-full bg-card px-3 text-[0.75rem] font-medium text-foreground shadow-sm ring-1 ring-border/60 transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:px-3.5 md:text-[0.8125rem]"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <section className="mt-6 md:mt-10" aria-labelledby="trending-heading">
            <SectionHeading id="trending-heading" title="Trending now" href="/shop" />
            <ProductRail products={trending} />
          </section>
        </>
      ) : results.length > 0 ? (
        <section className="mt-5 md:mt-6" aria-live="polite">
          <p className="mb-3 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{results.length}</span>{' '}
            {results.length === 1 ? 'result' : 'results'} for{' '}
            <span className="font-semibold text-foreground">&ldquo;{trimmed}&rdquo;</span>
          </p>
          <ProductGrid products={results} />
        </section>
      ) : (
        <div className="mt-5 rounded-[1.5rem] bg-card p-5 text-center shadow-sm ring-1 ring-border/50 md:p-10">
          <p className="font-serif text-xl md:text-2xl">
            Nothing matches &ldquo;{trimmed}&rdquo;
          </p>
          <p className="mx-auto mt-2 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
            Try a colour, a fabric type like velvet or linen, or browse the full
            catalogue.
          </p>
          <Link href="/shop" className={cn(pillPrimary, 'mt-5 h-11')}>
            Browse all products
          </Link>
        </div>
      )}
    </div>
  )
}
