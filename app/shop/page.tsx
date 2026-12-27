import type { Metadata } from 'next'
import Link from 'next/link'
import { ProductGrid } from '@/components/product/product-collection'
import { ShopControls } from '@/components/shop/shop-controls'
import {
  listProducts,
  parseDepartment,
  parseShopSort,
} from '@/lib/catalog'
import { eyebrow, pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { getCatalog, getCatalogDepartments } from '@/lib/storefront'
import { HomeSearch } from '@/components/home/home-search'

export const metadata: Metadata = {
  title: 'Shop fabrics, Islamic items & ready-made wears',
  description:
    'Browse fabrics, Islamic items and ready-made wears at Bint Aliyy Enterprise.',
}

interface ShopPageProps {
  searchParams: Promise<{ department?: string; sort?: string }>
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams
  const department = parseDepartment(params.department)
  const sort = parseShopSort(params.sort)
  const [catalog, departments] = await Promise.all([
    getCatalog(),
    getCatalogDepartments(),
  ])
  const items = listProducts({ department, sort, source: catalog })
  const activeDepartment =
    department === 'all'
      ? undefined
      : departments.find((item) => item.slug === department)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-4 pt-3 md:px-6 md:pt-6 lg:px-8">
      <header className="mb-3.5 md:mb-6">
        <p className={eyebrow}>Bint Aliyy catalogue</p>
        <h1 className="mt-0.5 font-serif text-[1.375rem] leading-none md:text-4xl">
          {activeDepartment ? activeDepartment.name : 'Shop all products'}
        </h1>
        <p className="mt-2 max-w-lg text-pretty text-sm leading-relaxed text-muted-foreground">
          {activeDepartment
            ? activeDepartment.blurb
            : 'Fabrics, Islamic items and ready-made wears, all in one place.'}
        </p>
      </header>

      <div className="mb-4 md:hidden">
        <HomeSearch />
      </div>

      <ShopControls department={department} sort={sort} count={items.length} />

      {items.length > 0 ? (
        <ProductGrid products={items} className="mt-5 md:mt-8" />
      ) : (
        <div className="mt-6 rounded-[1.75rem] bg-card p-6 text-center shadow-sm ring-1 ring-border/50 md:p-8">
          <p className="font-serif text-2xl">Nothing here yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Try another department or view the full catalogue.
          </p>
          <Link href="/shop" className={cn(pillPrimary, 'mt-5 h-11')}>
            View all products
          </Link>
        </div>
      )}
    </div>
  )
}
