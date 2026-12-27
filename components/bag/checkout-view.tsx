'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, useTransition } from 'react'
import { Check, CircleAlert, Landmark, LoaderCircle, Lock, Phone } from 'lucide-react'
import { formatNaira } from '@/lib/format'
import { placeOrder, type PlaceOrderResult } from '@/lib/actions/orders'
import type { StoreSettings } from '@/lib/settings'
import { useCart } from '@/components/providers/cart-provider'
import { BackButton } from '@/components/layout/back-button'
import { cardSurface, eyebrow, pillOutline, pillPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'

const fieldClassName =
  'h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40'

function bankDetailsConfigured(settings: StoreSettings): boolean {
  return Boolean(
    settings.bank_name && settings.bank_account_number && settings.bank_account_name,
  )
}

export function CheckoutView({ settings }: { settings: StoreSettings }) {
  const { bag, totals, hydrated, clearBag } = useCart()
  const [result, setResult] = useState<PlaceOrderResult | null>(null)
  const [pending, startTransition] = useTransition()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const response = await placeOrder({
        customerName: String(formData.get('customerName') ?? ''),
        customerPhone: String(formData.get('customerPhone') ?? ''),
        deliveryAddress: String(formData.get('deliveryAddress') ?? ''),
        deliveryNote: String(formData.get('deliveryNote') ?? ''),
        items: bag.map((line) => ({
          slug: line.slug,
          colorway: line.colorway,
          quantity: line.quantity,
        })),
      })

      setResult(response)
      if (response.ok) {
        clearBag()
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    })
  }

  const header = (
    <>
      <div className="mb-3 grid grid-cols-[auto_1fr_auto] items-center md:hidden">
        <BackButton fallbackHref="/bag" label="Back to bag" />
        <h1 className="text-center text-[0.875rem] font-bold">Checkout</h1>
        <span className="size-11" aria-hidden />
      </div>

      <header className="mb-5 hidden md:block">
        <p className={eyebrow}>Almost there</p>
        <h1 className="mt-1 font-serif text-4xl leading-none">Checkout</h1>
      </header>
    </>
  )

  if (result?.ok && result.order) {
    const order = result.order
    return (
      <div className="mx-auto w-full max-w-2xl px-4 pt-3 md:px-6 md:pt-6 lg:px-8">
        {header}
        <section
          className={cn(cardSurface, 'px-5 py-7 md:px-8 md:py-10')}
          aria-labelledby="order-placed-heading"
        >
          <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-6" aria-hidden />
          </span>
          <h2
            id="order-placed-heading"
            className="mt-4 font-serif text-[1.625rem] leading-tight md:text-4xl"
          >
            Order received.
          </h2>
          <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
            Keep your reference handy — a member of the team will call you to
            confirm availability and payment before the order is packed.
          </p>

          <dl className="mt-5 grid gap-3 rounded-2xl bg-secondary/70 p-4 text-sm sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Order reference
              </dt>
              <dd className="mt-0.5 font-mono text-lg font-bold tracking-tight">
                {order.reference}
              </dd>
            </div>
            <div className="sm:text-right">
              <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Total due
              </dt>
              <dd className="mt-0.5 text-lg font-extrabold tabular-nums">
                {formatNaira(order.total)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-border/70 p-4">
            <Landmark className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <div className="text-sm leading-relaxed">
              {bankDetailsConfigured(settings) ? (
                <>
                  <p className="font-semibold">Pay by bank transfer</p>
                  <dl className="mt-2 grid gap-1 text-muted-foreground">
                    <div className="flex flex-wrap gap-x-2">
                      <dt>Bank:</dt>
                      <dd className="font-medium text-foreground">{settings.bank_name}</dd>
                    </div>
                    <div className="flex flex-wrap gap-x-2">
                      <dt>Account name:</dt>
                      <dd className="font-medium text-foreground">
                        {settings.bank_account_name}
                      </dd>
                    </div>
                    <div className="flex flex-wrap gap-x-2">
                      <dt>Account number:</dt>
                      <dd className="font-mono font-medium tracking-wide text-foreground">
                        {settings.bank_account_number}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-2 text-muted-foreground">
                    Use your reference <span className="font-semibold text-foreground">{order.reference}</span>{' '}
                    as the transfer narration.
                  </p>
                </>
              ) : (
                <p className="text-muted-foreground">
                  Our finance officer will share the bank transfer details when we
                  call to confirm your order — nothing has been charged yet.
                </p>
              )}
            </div>
          </div>

          {settings.support_phone ? (
            <a
              href={`tel:${settings.support_phone.replace(/[^0-9+]/g, '')}`}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              <Phone className="size-4" aria-hidden />
              {settings.support_phone}
            </a>
          ) : null}

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link href="/shop" className={cn(pillPrimary, 'h-11 px-5')}>
              Continue shopping
            </Link>
            <Link href="/" className={cn(pillOutline, 'h-11 px-5')}>
              Back to home
            </Link>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-3 md:px-6 md:pt-6 lg:px-8">
      {header}

      {!hydrated ? (
        <div className={cn(cardSurface, 'h-56 animate-pulse')} aria-hidden />
      ) : bag.length === 0 ? (
        <div className={cn(cardSurface, 'flex flex-col items-center px-6 py-12 text-center')}>
          <p className="font-serif text-2xl">Nothing to check out yet</p>
          <p className="mt-2 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
            Your bag is empty. Add a fabric or sewing essential first.
          </p>
          <Link href="/shop" className={cn(pillPrimary, 'mt-5 h-11')}>
            Browse the catalogue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
          <div className="min-w-0">
            <section aria-labelledby="order-items-heading">
              <h2 id="order-items-heading" className="mb-2.5 text-sm font-bold">
                Order summary
              </h2>
              <ul className={cn(cardSurface, 'divide-y divide-border/70 px-3.5 md:px-4')}>
                {bag.map((line) => (
                  <li key={line.id} className="flex items-center gap-3 py-3.5">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                      <Image src={line.image} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{line.name}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {line.colorway} · {line.quantity}{' '}
                        {line.unit === 'yd' ? 'yds' : line.quantity === 1 ? 'pc' : 'pcs'}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-bold tabular-nums">
                      {formatNaira(line.unitPrice * line.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <form onSubmit={handleSubmit} className="mt-4" noValidate>
              <section
                aria-labelledby="delivery-heading"
                className={cn(cardSurface, 'p-4 md:p-5')}
              >
                <h2 id="delivery-heading" className="text-sm font-bold">
                  Delivery details
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  We call every buyer before dispatch to confirm quantity,
                  delivery cost and payment.
                </p>

                <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="customerName" className="mb-1.5 block text-xs font-semibold">
                      Full name
                    </label>
                    <input
                      id="customerName"
                      name="customerName"
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={80}
                      placeholder="e.g. Amina Bello"
                      className={fieldClassName}
                    />
                  </div>
                  <div>
                    <label htmlFor="customerPhone" className="mb-1.5 block text-xs font-semibold">
                      Phone number
                    </label>
                    <input
                      id="customerPhone"
                      name="customerPhone"
                      type="tel"
                      required
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={24}
                      placeholder="0803 000 0000"
                      className={fieldClassName}
                    />
                  </div>
                </div>

                <div className="mt-3.5">
                  <label htmlFor="deliveryAddress" className="mb-1.5 block text-xs font-semibold">
                    Delivery address
                  </label>
                  <textarea
                    id="deliveryAddress"
                    name="deliveryAddress"
                    required
                    rows={3}
                    maxLength={400}
                    autoComplete="street-address"
                    placeholder="House number, street, area, city and state"
                    className={cn(fieldClassName, 'h-auto resize-y py-2.5 leading-relaxed')}
                  />
                </div>

                <div className="mt-3.5">
                  <label htmlFor="deliveryNote" className="mb-1.5 block text-xs font-semibold">
                    Delivery note <span className="font-normal text-muted-foreground">(optional)</span>
                  </label>
                  <textarea
                    id="deliveryNote"
                    name="deliveryNote"
                    rows={2}
                    maxLength={300}
                    placeholder="Landmark, preferred delivery time, colour requests…"
                    className={cn(fieldClassName, 'h-auto resize-y py-2.5 leading-relaxed')}
                  />
                </div>

                {result && !result.ok && result.message ? (
                  <p
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-xl bg-destructive/10 px-3.5 py-3 text-sm leading-snug text-destructive"
                  >
                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <span>{result.message}</span>
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={pending}
                  className={cn(pillPrimary, 'mt-5 h-12 w-full disabled:opacity-60')}
                >
                  {pending ? (
                    <LoaderCircle className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <Lock className="size-4" aria-hidden />
                  )}
                  {pending ? 'Placing order…' : `Place order · ${formatNaira(totals.total)}`}
                </button>
                <p className="mt-2.5 text-center text-xs leading-relaxed text-muted-foreground">
                  No payment is taken online. You pay by bank transfer after we confirm.
                </p>
              </section>
            </form>
          </div>

          <aside
            className={cn(cardSurface, 'p-4 md:p-5 lg:sticky lg:top-24')}
            aria-label="Totals"
          >
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-semibold tabular-nums">{formatNaira(totals.subtotal)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-4 text-sm">
              <span className="text-muted-foreground">
                Discount
                {totals.discountRate > 0 ? (
                  <span className="ml-1.5 font-semibold text-destructive">
                    {Math.round(totals.discountRate * 100)}%
                  </span>
                ) : null}
              </span>
              <span
                className={cn(
                  'font-semibold tabular-nums',
                  totals.discount > 0 ? 'text-destructive' : 'text-muted-foreground',
                )}
              >
                {totals.discount > 0 ? `−${formatNaira(totals.discount)}` : formatNaira(0)}
              </span>
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-border/70 pt-4">
              <span className="font-semibold">
                Total{' '}
                <span className="text-xs font-medium text-muted-foreground">
                  ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
                </span>
              </span>
              <span className="text-base font-extrabold tracking-tight tabular-nums md:text-xl">
                {formatNaira(totals.total)}
              </span>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-2xl bg-primary-soft p-3.5">
              <Landmark className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <p className="text-xs leading-relaxed text-foreground">
                <span className="font-semibold">Bank transfer only.</span>{' '}
                {bankDetailsConfigured(settings)
                  ? 'Account details appear as soon as your order is placed.'
                  : 'Our finance officer shares account details when we confirm your order.'}
              </p>
            </div>

            <div className="mt-4">
              <Link href="/bag" className={cn(pillOutline, 'h-10 w-full')}>
                Back to bag
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
