'use client'

import Image from 'next/image'
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Heart, ShoppingBag, Star } from 'lucide-react'
import { toast } from 'sonner'
import { getCover, type Product } from '@/lib/catalog'
import { formatFavourites, formatNaira, formatRating, unitNoun } from '@/lib/format'
import { useCart } from '@/components/providers/cart-provider'
import { BackButton } from '@/components/layout/back-button'
import { BagLink } from '@/components/layout/bag-link'
import { QuantityStepper } from '@/components/ui/quantity-stepper'
import { pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

const proofAvatars = [
  { initials: 'AA', tone: 'bg-primary text-primary-foreground' },
  { initials: 'FO', tone: 'bg-foreground text-background' },
  { initials: 'KM', tone: 'bg-primary-soft text-primary' },
  { initials: 'YB', tone: 'bg-secondary text-foreground' },
]

export function ProductDetail({ product }: { product: Product }) {
  const cover = getCover(product)
  const [colorName, setColorName] = useState(cover.name)
  const [quantity, setQuantity] = useState(1)
  const [expanded, setExpanded] = useState(false)
  const { addToBag, toggleSaved, isSaved } = useCart()

  const colorway = product.colorways.find((item) => item.name === colorName) ?? cover
  const saved = isSaved(product.slug)
  const maxQuantity = Math.min(product.maxQuantity, product.stock)
  const quantityLabel = product.unit === 'yd' ? 'yards' : 'quantity'
  const lowStock = product.stock <= 30

  const handleAdd = () => {
    addToBag(product, colorway.name, quantity)
    toast.success(
      `${quantity} ${unitNoun(product.unit, quantity)} of ${product.name} added to bag`,
    )
  }

  const handleSave = () => {
    toggleSaved(product, colorway.name)
    toast(saved ? 'Removed from saved' : `Saved ${product.name}`)
  }

  const addButton = (extraClassName?: string) => (
    <button
      type="button"
      onClick={handleAdd}
      className={cn(pillPrimary, 'h-13', extraClassName)}
    >
      <ShoppingBag className="size-5 shrink-0" aria-hidden />
      Add to Cart
    </button>
  )

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-3 md:px-6 md:pt-6 lg:px-8">
      <div className="mb-3 flex items-center justify-between md:hidden">
        <BackButton fallbackHref="/shop" />
        <BagLink />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-card shadow-sm ring-1 ring-border/50 md:aspect-[5/4] md:rounded-[2rem] lg:aspect-square">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={colorway.image}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32, ease: 'easeOut' }}
                className="absolute inset-0"
              >
                <Image
                  src={colorway.image}
                  alt={`${product.name} in ${colorway.name}`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 500px, 100vw"
                  className="object-contain p-3 md:p-6"
                />
              </motion.div>
            </AnimatePresence>
            {product.badge ? (
              <span className="absolute left-3 top-3 rounded-full bg-card/95 px-2.5 py-1 text-[0.625rem] font-bold uppercase tracking-wider text-primary shadow-sm backdrop-blur md:left-4 md:top-4 md:px-3 md:py-1.5 md:text-[11px]">
                {product.badge}
              </span>
            ) : null}
          </div>

          <div
            role="group"
            aria-label="Colourways"
            className="mt-3 flex gap-2 overflow-x-auto px-0.5 py-1 no-scrollbar"
          >
            {product.colorways.map((item) => {
              const active = item.name === colorway.name
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setColorName(item.name)}
                  aria-pressed={active}
                  aria-label={`${item.name} colourway`}
                  className={cn(
                    'relative size-14 shrink-0 overflow-hidden rounded-xl bg-card ring-1 ring-border/60 transition md:size-16',
                    active
                      ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                      : 'hover:ring-foreground/30',
                    focusRing,
                  )}
                >
                  <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
                </button>
              )
            })}
          </div>
        </div>

        <section
          aria-label="Product information"
          className="self-start rounded-[1.5rem] bg-card p-3.5 shadow-sm ring-1 ring-border/50 md:rounded-[2rem] md:p-6 lg:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-primary md:text-[11px] md:tracking-[0.2em]">
                {product.categoryLabel} · {product.unitLabel}
              </p>
              <h1 className="mt-0.5 text-balance text-[1.0625rem] font-bold leading-[1.15] tracking-tight md:mt-1 md:text-2xl">
                {product.name}
              </h1>
            </div>
            <button
              type="button"
              onClick={handleSave}
              aria-pressed={saved}
              aria-label={saved ? 'Remove from saved' : 'Save for later'}
              className={cn(
                'grid size-11 shrink-0 place-items-center rounded-full bg-card text-foreground shadow-sm ring-1 ring-border/60 transition hover:bg-secondary active:scale-95',
                focusRing,
              )}
            >
              <Heart
                className={cn('size-5', saved && 'fill-destructive text-destructive')}
                aria-hidden
              />
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 md:mt-3 md:gap-x-3 md:gap-y-1.5">
            <p className="flex items-baseline gap-1">
              <span className="text-[1.25rem] font-extrabold tracking-tight md:text-2xl">
                {formatNaira(product.price)}
              </span>
              <span className="text-[0.8125rem] font-semibold text-muted-foreground md:text-sm">
                /{product.unit}
              </span>
            </p>
            {product.compareAtPrice ? (
              <span className="text-[0.8125rem] font-semibold text-destructive line-through md:text-sm">
                {formatNaira(product.compareAtPrice)}/{product.unit}
              </span>
            ) : null}
            <span className="ml-auto inline-flex items-center gap-1 text-[0.75rem] md:text-[0.8125rem]">
              <Star className="size-3 fill-star text-star md:size-3.5" aria-hidden />
              <span className="font-bold">{formatRating(product.rating)}</span>
              <span className="text-muted-foreground">
                /5 ({product.reviewCount} reviews)
              </span>
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <label className="relative flex h-10 cursor-pointer items-center gap-2 rounded-full bg-muted px-3 text-[0.75rem] font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring md:h-11 md:px-4 md:text-[0.8125rem]">
              <span className="sr-only">Colour</span>
              <span
                aria-hidden
                className="size-4 shrink-0 rounded-full ring-1 ring-foreground/15"
                style={{ backgroundColor: colorway.hex }}
              />
              <span className="truncate">{colorway.name}</span>
              <ChevronDown
                className="ml-auto size-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <select
                value={colorway.name}
                onChange={(event) => setColorName(event.target.value)}
                aria-label="Colour"
                className="absolute inset-0 cursor-pointer appearance-none rounded-full opacity-0"
              >
                {product.colorways.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="relative flex h-10 cursor-pointer items-center gap-2 rounded-full bg-muted px-3 text-[0.75rem] font-semibold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring md:h-11 md:px-4 md:text-[0.8125rem]">
              <span className="font-medium text-muted-foreground">
                {product.unit === 'yd' ? 'Yards' : 'Qty'}
              </span>
              <span className="tabular-nums">{quantity}</span>
              <ChevronDown
                className="ml-auto size-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <select
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
                aria-label={product.unit === 'yd' ? 'Yards' : 'Quantity'}
                className="absolute inset-0 cursor-pointer appearance-none rounded-full opacity-0"
              >
                {Array.from({ length: maxQuantity }, (_, index) => index + 1).map(
                  (amount) => (
                    <option key={amount} value={amount}>
                      {amount}
                    </option>
                  ),
                )}
              </select>
            </label>
          </div>

          <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <span
              aria-hidden
              className={cn(
                'size-1.5 rounded-full',
                lowStock ? 'bg-destructive' : 'bg-primary',
              )}
            />
            {lowStock
              ? `Low stock · only ${product.stock} ${unitNoun(product.unit, product.stock)} left`
              : `In stock · ${product.stock} ${unitNoun(product.unit, product.stock)} available`}
          </p>

          <div className="mt-4 border-t border-border/70 pt-4">
            <h2 className="text-sm font-bold">Description</h2>
            <p
              id="product-description"
              className={cn(
                'mt-1.5 text-sm leading-relaxed text-muted-foreground',
                !expanded && 'line-clamp-2',
              )}
            >
              {product.description}
            </p>
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              aria-controls="product-description"
              className="mt-1.5 rounded-sm text-sm font-semibold underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {expanded ? 'Read less' : 'Read more'}
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3 border-t border-border/70 pt-4">
            <div className="flex shrink-0" aria-hidden>
              {proofAvatars.map((avatar, index) => (
                <span
                  key={avatar.initials}
                  className={cn(
                    'grid size-6 place-items-center rounded-full text-[9px] font-bold ring-2 ring-card',
                    avatar.tone,
                    index > 0 && '-ml-2',
                  )}
                >
                  {avatar.initials}
                </span>
              ))}
            </div>
            <p className="text-[0.75rem] text-muted-foreground md:text-[0.8125rem]">
              <span className="font-semibold text-foreground">
                {formatFavourites(product.favoriteCount)}+ people
              </span>{' '}
              favourite this
            </p>
          </div>

          <div className="mt-5 hidden items-center gap-3 md:flex">
            <QuantityStepper
              value={quantity}
              min={1}
              max={maxQuantity}
              onChange={setQuantity}
              label={quantityLabel}
              size="md"
            />
            {addButton('h-12 flex-1')}
          </div>
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-md items-center gap-2.5">
          <QuantityStepper
            value={quantity}
            min={1}
            max={maxQuantity}
            onChange={setQuantity}
            label={quantityLabel}
            size="md"
            className="rounded-full bg-card p-1 shadow-sm ring-1 ring-border/60"
          />
          {addButton('h-12 min-w-0 flex-1')}
        </div>
      </div>
    </div>
  )
}
