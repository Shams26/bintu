'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BookmarkPlus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { BAG_PROMOTION, type BagLine } from '@/lib/bag'
import { formatNaira } from '@/lib/format'
import { useCart } from '@/components/providers/cart-provider'
import { BackButton } from '@/components/layout/back-button'
import { QuantityStepper } from '@/components/ui/quantity-stepper'
import { cardSurface, eyebrow, pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'
import { OrderTracker } from '@/components/orders/order-tracker'

type BagTab = 'bag' | 'saved'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

export function BagView() {
  const {
    bag,
    saved,
    hydrated,
    totals,
    updateQuantity,
    removeFromBag,
    saveForLater,
    moveToBag,
    removeSaved,
  } = useCart()
  const [tab, setTab] = useState<BagTab>('bag')

  const showSummary = tab === 'bag' && bag.length > 0
  const lines = tab === 'bag' ? bag : saved

  const handleRemove = (line: BagLine) => {
    removeFromBag(line.id)
    toast(`Removed ${line.name}`)
  }

  const handleSaveForLater = (line: BagLine) => {
    saveForLater(line.id)
    toast(`Moved ${line.name} to save for later`)
  }

  const handleMoveToBag = (line: BagLine) => {
    moveToBag(line.id)
    toast.success(`${line.name} moved to bag`)
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-3 md:px-6 md:pt-6 lg:px-8">
      <div className="mb-3 grid grid-cols-[auto_1fr_auto] items-center md:hidden">
        <BackButton fallbackHref="/" />
        <h1 className="text-center text-[0.875rem] font-bold">Shopping Bag</h1>
        <span className="size-11" aria-hidden />
      </div>

      <header className="mb-5 hidden md:block">
        <p className={eyebrow}>Your selection</p>
        <h1 className="mt-1 font-serif text-4xl leading-none">Shopping Bag</h1>
      </header>

      <OrderTracker />

      <div
        role="tablist"
        aria-label="Bag views"
        className="mb-3.5 grid grid-cols-2 rounded-full bg-secondary p-1 md:mb-6 md:max-w-xs"
      >
        {(['bag', 'saved'] as const).map((key) => {
          const active = tab === key
          return (
            <button
              key={key}
              type="button"
              role="tab"
              id={`bag-tab-${key}`}
              aria-selected={active}
              aria-controls={`bag-panel-${key}`}
              onClick={() => setTab(key)}
              className={cn(
                'h-9 rounded-full text-[0.75rem] font-semibold transition-colors md:text-[0.8125rem]',
                active
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
                focusRing,
              )}
            >
              {key === 'bag' ? 'My Bag' : 'Save For Later'}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id={`bag-panel-${tab}`}
        aria-labelledby={`bag-tab-${tab}`}
        className={cn(
          'grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:gap-8',
          showSummary && 'lg:grid-cols-[minmax(0,1fr)_380px]',
        )}
      >
        <div className="min-w-0">
          {!hydrated ? (
            <ul className="flex flex-col gap-3" aria-hidden>
              {[0, 1].map((item) => (
                <li
                  key={item}
                  className={cn(cardSurface, 'flex animate-pulse gap-3 p-3')}
                >
                  <div className="size-20 shrink-0 rounded-2xl bg-muted sm:size-24" />
                  <div className="flex-1">
                    <div className="h-4 w-2/3 rounded-full bg-muted" />
                    <div className="mt-2.5 h-3 w-1/2 rounded-full bg-muted" />
                    <div className="mt-6 h-8 w-28 rounded-full bg-muted" />
                  </div>
                </li>
              ))}
            </ul>
          ) : lines.length === 0 ? (
            <EmptyPanel
              title={tab === 'bag' ? 'Your bag is empty' : 'Nothing saved yet'}
              description={
                tab === 'bag'
                  ? 'Add a fabric or sewing essential and it will wait for you here.'
                  : 'Tap the heart on any product to keep it here for later.'
              }
              href="/shop"
              linkLabel="Browse the catalogue"
            />
          ) : (
            <ul className="flex flex-col gap-3">
              <AnimatePresence initial={false}>
                {lines.map((line, index) => (
                  <motion.li
                    key={line.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className={cn(cardSurface, 'flex gap-3 p-3 md:p-3.5')}
                  >
                    <Link
                      href={`/product/${line.slug}`}
                      className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted sm:size-24"
                    >
                      <Image
                        src={line.image}
                        alt={line.name}
                        fill
                        priority={index === 0}
                        sizes="96px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/product/${line.slug}`}
                            className="block truncate text-sm font-semibold hover:text-primary"
                          >
                            {line.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Price per {line.unit}:{' '}
                            <span className="font-medium text-foreground">
                              {formatNaira(line.unitPrice)}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {line.colorway}
                            {tab === 'bag'
                              ? ` · ${line.quantity} ${line.unit === 'yd' ? 'yds' : line.quantity === 1 ? 'pc' : 'pcs'}`
                              : ''}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {tab === 'bag' ? (
                            <button
                              type="button"
                              onClick={() => handleSaveForLater(line)}
                              aria-label={`Save ${line.name} for later`}
                              className={cn(
                                'grid size-9 place-items-center rounded-full bg-secondary text-muted-foreground transition hover:text-foreground',
                                focusRing,
                              )}
                            >
                              <BookmarkPlus className="size-4" aria-hidden />
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() =>
                              tab === 'bag' ? handleRemove(line) : removeSaved(line.id)
                            }
                            aria-label={`Remove ${line.name}`}
                            className={cn(
                              'grid size-9 place-items-center rounded-full bg-destructive/10 text-destructive transition hover:bg-destructive/15',
                              focusRing,
                            )}
                          >
                            <Trash2 className="size-4" aria-hidden />
                          </button>
                        </div>
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                        {tab === 'bag' ? (
                          <>
                            <QuantityStepper
                              value={line.quantity}
                              min={1}
                              max={line.maxQuantity}
                              onChange={(value) => updateQuantity(line.id, value)}
                              label="quantity"
                              size="sm"
                            />
                            <p className="text-sm font-bold tabular-nums md:text-base">
                              {formatNaira(line.unitPrice * line.quantity)}
                            </p>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleMoveToBag(line)}
                              className={cn(
                                pillPrimary,
                                'h-9 px-4 text-[0.75rem] md:text-xs',
                              )}
                            >
                              Move to bag
                            </button>
                            <p className="text-sm font-bold">
                              {formatNaira(line.unitPrice)}
                              <span className="text-xs font-medium text-muted-foreground">
                                /{line.unit}
                              </span>
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>

        {showSummary ? (
          <aside className={cn(cardSurface, 'p-4 md:p-5 lg:sticky lg:top-24')} aria-label="Order summary">
            <dl className="flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-4 text-sm">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="font-semibold tabular-nums">
                  {formatNaira(totals.subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 text-sm">
                <dt className="text-muted-foreground">
                  Discount
                  {totals.discountRate > 0 ? (
                    <span className="ml-1.5 font-semibold text-destructive">
                      {Math.round(totals.discountRate * 100)}%
                    </span>
                  ) : null}
                </dt>
                {totals.discount > 0 ? (
                  <dd className="font-semibold tabular-nums text-destructive">
                    −{formatNaira(totals.discount)}
                  </dd>
                ) : (
                  <dd className="text-right text-xs text-muted-foreground">
                    Add {totals.unitsToDiscount} more for {BAG_PROMOTION.rate * 100}% off
                  </dd>
                )}
              </div>
            </dl>

            <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-border/70 pt-4">
              <p className="font-semibold">
                Total{' '}
                <span className="text-xs font-medium text-muted-foreground">
                  ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
                </span>
              </p>
              <p className="text-base font-extrabold tracking-tight tabular-nums md:text-xl">
                {formatNaira(totals.total)}
              </p>
            </div>

            <Link href="/checkout" className={cn(pillPrimary, 'mt-4 h-11 w-full')}>
              Proceed To Checkout
            </Link>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
              Bank transfer · every payment is verified by our team
            </p>
          </aside>
        ) : null}
      </div>
    </div>
  )
}

function EmptyPanel({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string
  description: string
  href: string
  linkLabel: string
}) {
  return (
    <div className={cn(cardSurface, 'flex flex-col items-center px-6 py-10 text-center md:py-12')}>
      <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary">
        <ShoppingBag className="size-6" aria-hidden />
      </span>
      <p className="mt-3.5 font-serif text-xl md:text-2xl">{title}</p>
      <p className="mt-2 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <Link href={href} className={cn(pillPrimary, 'mt-5 h-11')}>
        {linkLabel}
      </Link>
    </div>
  )
}

