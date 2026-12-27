'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useActionState } from 'react'
import { SearchCheck, Check, PackageCheck, Truck, XCircle } from 'lucide-react'
import { motion } from 'motion/react'
import { trackOrder, type TrackOrderState } from '@/lib/actions/orders'
import { formatNaira } from '@/lib/format'
import { cardSurface } from '@/lib/ui'

const initialState: TrackOrderState = { status: 'idle' }
const stages = [
  { key: 'pending', label: 'Received', caption: 'Order received', icon: SearchCheck },
  { key: 'confirmed', label: 'Confirmed', caption: 'Team confirmed', icon: Check },
  { key: 'packed', label: 'Packed', caption: 'Being prepared', icon: PackageCheck },
  { key: 'delivered', label: 'Delivered', caption: 'Order delivered', icon: Truck },
]

export function OrderTracker({ showTimeline = false, initialReference = '' }: { showTimeline?: boolean; initialReference?: string }) {
  const [state, action, pending] = useActionState(trackOrder, initialState)
  return (
    <section className={`${cardSurface} mb-5 p-4 md:p-5`} aria-labelledby="track-order-heading">
      <div className="flex items-center gap-2">
        <SearchCheck className="size-5 text-primary" aria-hidden />
        <div>
          <h2 id="track-order-heading" className="font-semibold">Track an order</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Use the reference from your order confirmation.</p>
        </div>
      </div>
      <form action={action} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="order-reference" className="sr-only">Order reference</label>
        <input id="order-reference" name="reference" defaultValue={initialReference} placeholder="BA-8FD93CF2" maxLength={11} className="h-11 flex-1 rounded-xl border border-input bg-background px-3.5 text-sm uppercase outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40" />
        <button type="submit" disabled={pending} className="h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-60">{pending ? 'Checking…' : 'Track order'}</button>
      </form>
      {state.status === 'error' && state.message ? <p role="alert" className="mt-3 text-sm text-destructive">{state.message}</p> : null}
      {state.status === 'success' && state.order ? (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-secondary/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-mono font-bold">{state.order.reference}</span>
            <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-semibold capitalize text-primary">{state.order.status}</span>
          </div>
          {showTimeline ? (
            state.order.status === 'cancelled' ? (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                <XCircle className="size-5 shrink-0" aria-hidden />
                <span>This order has been cancelled. Please contact the store if you need help.</span>
              </div>
            ) : (
              <div className="relative mt-6 px-1">
              <div className="absolute left-[10%] right-[10%] top-5 h-1 rounded-full bg-border" />
              <motion.div
                className="absolute left-[10%] top-5 h-1 rounded-full bg-gradient-to-r from-primary to-brand"
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(0, Math.min(100, stages.findIndex((stage) => stage.key === state.order?.status) / (stages.length - 1) * 80))}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
              <div className="relative grid grid-cols-4 gap-1">
                {stages.map((stage, index) => {
                  const currentIndex = stages.findIndex((item) => item.key === state.order?.status)
                  const complete = index <= currentIndex
                  const Icon = stage.icon
                  return (
                    <motion.div key={stage.key} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.1 }} className="flex flex-col items-center text-center">
                      <span className={`grid size-10 place-items-center rounded-full border-4 border-secondary ${complete ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30' : 'bg-card text-muted-foreground'}`}>
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className={`mt-2 text-[0.65rem] font-semibold ${complete ? 'text-foreground' : 'text-muted-foreground'}`}>{stage.label}</span>
                      <span className="mt-0.5 hidden text-[0.6rem] text-muted-foreground sm:block">{stage.caption}</span>
                    </motion.div>
                  )
                })}
              </div>
              </div>
            )
          ) : null}
          {!showTimeline ? (
            <Link href={`/track?reference=${encodeURIComponent(state.order.reference)}`} className="mt-4 flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
              View order tracker
            </Link>
          ) : null}
          {showTimeline ? <ul className="mt-3 flex flex-col gap-2">
            {state.order.items.map((item, index) => (
              <li key={`${item.name}-${index}`} className="flex items-center gap-2 text-sm">
                {item.image ? <span className="relative size-10 shrink-0 overflow-hidden rounded-lg"><Image src={item.image} alt="" fill sizes="40px" className="object-cover" /></span> : null}
                <span className="min-w-0 flex-1 truncate">{item.name} · {item.colorway} × {item.quantity}</span>
              </li>
            ))}
          </ul> : null}
          <p className="mt-3 border-t border-border/60 pt-3 text-right text-sm font-bold">{formatNaira(state.order.total)}</p>
        </motion.div>
      ) : null}
    </section>
  )
}
