'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, ShoppingBag, Star } from 'lucide-react'
import { toast } from 'sonner'
import { getCover, type Product } from '@/lib/catalog'
import { formatNaira, formatRating } from '@/lib/format'
import { useCart } from '@/components/providers/cart-provider'
import { cn } from '@/lib/utils'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

export function ProductCard({
  product,
  priority = false,
  sizes = '(min-width: 1024px) 240px, (min-width: 768px) 30vw, 46vw',
  className,
}: {
  product: Product
  priority?: boolean
  sizes?: string
  className?: string
}) {
  const { addToBag, toggleSaved, isSaved } = useCart()
  const cover = getCover(product)
  const saved = isSaved(product.slug)

  const handleSave = () => {
    toggleSaved(product, cover.name)
    toast(saved ? 'Removed from saved' : `Saved ${product.name}`)
  }

  const handleAdd = () => {
    addToBag(product, cover.name, 1)
    toast.success(`${product.name} added to bag`)
  }

  return (
    <article className={cn('group relative', className)}>
      <Link
        href={`/product/${product.slug}`}
        aria-label={`${product.name}, ${formatNaira(product.price)} ${product.unitLabel}`}
        className={cn(
          'block rounded-[1.25rem] md:rounded-[1.5rem]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        )}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-card shadow-sm ring-1 ring-border/50 md:rounded-[1.5rem]">
          <Image
            src={cover.image}
            alt={product.name}
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          <span className="absolute left-2 top-2 inline-flex h-5 items-center gap-1 rounded-full bg-card/95 px-1.5 text-[0.625rem] font-bold shadow-sm backdrop-blur md:left-2.5 md:top-2.5 md:h-6 md:px-2 md:text-[11px]">
            <Star className="size-2.5 fill-star text-star md:size-3" aria-hidden />
            {formatRating(product.rating)}
          </span>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-card via-card/90 to-transparent px-2.5 pb-2.5 pt-8 md:px-3 md:pb-3 md:pt-10">
            <h3 className="line-clamp-2 pr-8 text-[0.75rem] font-semibold leading-[1.3] md:pr-9 md:text-[0.8125rem] md:leading-snug">
              {product.name}
            </h3>
            <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 pr-9 leading-tight">
              <span className="inline-flex items-baseline gap-0.5 whitespace-nowrap">
                <span className="text-sm font-extrabold">
                  {formatNaira(product.price)}
                </span>
                <span className="text-[0.625rem] font-medium text-muted-foreground md:text-[11px]">
                  /{product.unit}
                </span>
              </span>
              {product.compareAtPrice ? (
                <span className="whitespace-nowrap text-[0.625rem] font-medium text-muted-foreground line-through md:text-[11px]">
                  {formatNaira(product.compareAtPrice)}
                </span>
              ) : null}
            </p>
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={handleSave}
        aria-pressed={saved}
        aria-label={
          saved ? `Remove ${product.name} from saved` : `Save ${product.name} for later`
        }
        className={cn(
          'absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-card/95 text-foreground shadow-sm backdrop-blur transition hover:bg-card active:scale-90 md:right-2.5 md:top-2.5 md:size-8',
          focusRing,
        )}
      >
        <Heart
          className={cn(
            'size-3 md:size-3.5',
            saved && 'fill-destructive text-destructive',
          )}
          strokeWidth={2}
          aria-hidden
        />
      </button>

      <button
        type="button"
        onClick={handleAdd}
        aria-label={`Add ${product.name} to bag`}
        className={cn(
          'absolute bottom-2 right-2 grid size-7 place-items-center rounded-full bg-card text-foreground shadow-md ring-1 ring-border transition hover:bg-primary hover:text-primary-foreground active:scale-90 md:bottom-2.5 md:right-2.5 md:size-8',
          focusRing,
        )}
      >
        <ShoppingBag className="size-3 md:size-3.5" strokeWidth={2} aria-hidden />
      </button>
    </article>
  )
}
