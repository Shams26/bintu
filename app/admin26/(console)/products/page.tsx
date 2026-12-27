import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, Plus, Search } from 'lucide-react'
import { AdminNotice, PageHeading } from '@/components/admin/admin-ui'
import { getCatalog } from '@/lib/storefront'
import { getCover } from '@/lib/catalog'
import { formatNaira } from '@/lib/format'

interface ProductsPageProps {
  searchParams: Promise<{ q?: string; saved?: string; deleted?: string; error?: string }>
}

export default async function AdminProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams
  const catalog = await getCatalog()
  const query = (params.q ?? '').trim().toLowerCase()

  const items = query
    ? catalog.filter((product) =>
        [product.name, product.slug, product.categoryLabel, product.badge ?? '']
          .join(' ')
          .toLowerCase()
          .includes(query),
      )
    : catalog

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeading
        kicker="Catalogue"
        title="Products"
        description="Everything the storefront shows. Edit prices, stock, badges and colourways — changes go live immediately."
        action={
          <Link href="/admin26/products/new" className="admin-btn admin-btn-sm">
            <Plus className="size-3.5" aria-hidden />
            Add product
          </Link>
        }
      />

      {params.saved ? (
        <AdminNotice>
          Saved <span className="font-semibold">{params.saved}</span>. The storefront is already
          showing the update.
        </AdminNotice>
      ) : null}
      {params.deleted ? <AdminNotice>Product deleted from the catalogue.</AdminNotice> : null}
      {params.error ? <AdminNotice tone="error">{params.error}</AdminNotice> : null}

      <form method="get" className="flex items-center gap-2" role="search">
        <label htmlFor="product-search" className="sr-only">
          Filter products
        </label>
        <span className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--admin-muted)]"
            aria-hidden
          />
          <input
            id="product-search"
            name="q"
            type="search"
            defaultValue={params.q ?? ''}
            placeholder="Filter by name, slug or badge"
            className="admin-field pl-10"
          />
        </span>
        <button type="submit" className="admin-btn admin-btn-sm">
          Filter
        </button>
      </form>

      {items.length === 0 ? (
        <p className="admin-surface px-5 py-10 text-center text-sm text-[var(--admin-muted)]">
          {query
            ? `Nothing matches “${params.q}”. Try another word or clear the filter.`
            : 'The catalogue is empty. Add your first product to fill the storefront.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((product) => {
            const cover = getCover(product)
            return (
              <li key={product.slug}>
                <Link
                  href={`/admin26/products/${product.slug}`}
                  className="admin-surface flex items-center gap-3 p-3 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-brand)] md:gap-4 md:p-4"
                >
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10 md:size-16">
                    <Image src={cover.image} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-semibold text-[var(--admin-text)]">
                        {product.name}
                      </span>
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--admin-muted)]">
                      <span>{product.categoryLabel}</span>
                      <span aria-hidden>·</span>
                      <span className="font-semibold tabular-nums text-[var(--admin-text)]">
                        {formatNaira(product.price)}
                      </span>
                      <span aria-hidden>·</span>
                      <span className={product.stock === 0 ? 'text-[#ffb4a2]' : undefined}>
                        {product.stock} in stock
                      </span>
                    </span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      {product.featured ? (
                        <span className="rounded-full border border-[var(--admin-line-strong)] px-2 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-[#d9b3ff]">
                          Featured
                        </span>
                      ) : null}
                      {product.isNew ? (
                        <span className="rounded-full border border-[rgba(69,209,155,0.4)] px-2 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-[#8fe8c4]">
                          New
                        </span>
                      ) : null}
                      {product.stock === 0 ? (
                        <span className="rounded-full border border-[rgba(240,96,63,0.45)] px-2 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wide text-[#ffb4a2]">
                          Out of stock
                        </span>
                      ) : null}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-[var(--admin-muted)]" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
