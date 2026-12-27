import type { Product } from '@/lib/catalog'
import { cn } from '@/lib/utils'
import { ProductCard } from './product-card'

/** Horizontal snap rail on phones, responsive grid from tablet up. */
export function ProductRail({
  products,
  className,
}: {
  products: Product[]
  className?: string
}) {
  return (
    <div
      className={cn(
        '-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4',
        className,
      )}
    >
      {products.map((product, index) => (
        <div
          key={product.slug}
          className="w-[46vw] max-w-[176px] shrink-0 snap-start sm:w-[200px] md:w-auto md:max-w-none"
        >
          <ProductCard product={product} priority={index < 2} />
        </div>
      ))}
    </div>
  )
}

export function ProductGrid({
  products,
  className,
}: {
  products: Product[]
  className?: string
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-6 lg:grid-cols-4 lg:gap-x-5',
        className,
      )}
    >
      {products.map((product, index) => (
        <ProductCard
          key={product.slug}
          product={product}
          priority={index < 4}
          sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 46vw"
        />
      ))}
    </div>
  )
}
