import type { Metadata } from 'next'
import { OrderTracker } from '@/components/orders/order-tracker'
import { BackButton } from '@/components/layout/back-button'
import { eyebrow } from '@/lib/ui'

export const metadata: Metadata = {
  title: 'Track your order',
  description: 'Follow the progress of your Bint Aliyy order from confirmation to delivery.',
}

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>
}) {
  const params = await searchParams
  const reference = (params.reference ?? '').toUpperCase().slice(0, 11)

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-10 pt-3 md:px-6 md:pt-8 lg:px-8">
      <div className="mb-4 md:hidden">
        <BackButton fallbackHref="/bag" label="Back to bag" />
      </div>
      <header className="mb-5">
        <p className={eyebrow}>Order progress</p>
        <h1 className="mt-1 font-serif text-3xl leading-none md:text-4xl">Track your order</h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
          See each stage of your order as our team confirms, prepares and delivers it.
        </p>
      </header>
      <OrderTracker showTimeline initialReference={reference} />
    </div>
  )
}
