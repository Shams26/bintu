import Image from 'next/image'
import { Phone } from 'lucide-react'
import { PageHeading, StatusChip, formatOrderDate } from '@/components/admin/admin-ui'
import { StatusForm } from '@/components/admin/status-form'
import { ORDER_STATUSES, listAdminOrders } from '@/lib/admin/queries'
import { updateOrderStatus } from '@/lib/actions/admin-store'
import { formatNaira } from '@/lib/format'

const statusOptions = ORDER_STATUSES.map((status) => ({
  value: status,
  label: status.charAt(0).toUpperCase() + status.slice(1),
}))

const lagosDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Lagos',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function getLagosDate(value: string | Date): string {
  return lagosDateFormatter.format(new Date(value))
}

function isDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime())
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>
}) {
  const params = await searchParams
  const orders = await listAdminOrders()
  const today = getLagosDate(new Date())
  const selectedDate = params.date === 'all' ? 'all' : params.date && isDate(params.date) ? params.date : today
  const filteredOrders = selectedDate === 'all'
    ? orders
    : orders.filter((order) => getLagosDate(order.createdAt) === selectedDate)
  const pendingCount = filteredOrders.filter((order) => order.status === 'pending').length
  const orderValue = filteredOrders
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + order.total, 0)
  const sorted = [
    ...filteredOrders.filter((order) => order.status === 'pending'),
    ...filteredOrders.filter((order) => order.status !== 'pending'),
  ]
  const periodLabel = selectedDate === 'all' ? 'all dates' : selectedDate === today ? 'today' : selectedDate

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeading
        kicker="Orders"
        title="Order book"
        description={
          pendingCount > 0
            ? `${pendingCount} ${pendingCount === 1 ? 'order is' : 'orders are'} waiting for a confirmation call.`
            : `Showing ${periodLabel}. New checkouts appear here instantly.`
        }
      />

      <section className="admin-surface flex flex-col gap-4 p-4 md:flex-row md:items-end md:justify-between md:p-5" aria-label="Filter orders by date">
        <div>
          <p className="text-sm font-bold text-[var(--admin-text)]">Order value</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[var(--admin-text)]">{formatNaira(orderValue)}</p>
          <p className="mt-1 text-xs text-[var(--admin-muted)]">{filteredOrders.length} {filteredOrders.length === 1 ? 'order' : 'orders'} · cancelled orders excluded</p>
        </div>
        <form method="get" action="/admin26/orders" className="flex flex-wrap items-end gap-2">
          <div>
            <label htmlFor="order-date" className="admin-field-label">Select date</label>
            <input id="order-date" name="date" type="date" value={selectedDate === 'all' ? '' : selectedDate} max={today} className="admin-field h-11 min-w-40" />
          </div>
          <button type="submit" className="admin-btn admin-btn-sm h-11">Apply</button>
          <a href="/admin26/orders?date=today" className="admin-btn admin-btn-ghost admin-btn-sm h-11">Today</a>
          <a href="/admin26/orders?date=all" className="admin-btn admin-btn-ghost admin-btn-sm h-11">All dates</a>
        </form>
      </section>

      {sorted.length === 0 ? (
        <p className="admin-surface px-5 py-10 text-center text-sm text-[var(--admin-muted)]">
          No orders found for {periodLabel}. Try another date or view all dates.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {sorted.map((order) => (
            <article
              key={order.id}
              id={`order-${order.id}`}
              className="admin-surface scroll-mt-24 p-4 md:p-5"
              aria-label={`Order ${order.reference}`}
            >
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-sm font-bold tracking-wide text-[var(--admin-text)]">
                    {order.reference}
                  </p>
                  <p className="mt-1 text-xs text-[var(--admin-muted)]">
                    {formatOrderDate(order.createdAt)}
                  </p>
                </div>
                <StatusChip status={order.status} />
              </header>

              <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--admin-text)]">
                    {order.customerName}
                  </p>
                  <a
                    href={`tel:${order.customerPhone.replace(/[^0-9+]/g, '')}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--admin-brand)] hover:text-[#c391ff]"
                  >
                    <Phone className="size-3.5" aria-hidden />
                    {order.customerPhone}
                  </a>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--admin-muted)]">
                    {order.deliveryAddress}
                  </p>
                  {order.deliveryNote ? (
                    <p className="mt-2 rounded-xl border border-[var(--admin-line)] bg-white/[0.02] px-3 py-2 text-xs leading-relaxed text-[var(--admin-muted)]">
                      <span className="font-semibold text-[var(--admin-text)]">Note:</span>{' '}
                      {order.deliveryNote}
                    </p>
                  ) : null}
                </div>

                <div className="min-w-0">
                  <ul className="flex flex-col gap-2">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-start justify-between gap-3 text-sm">
                        {item.image ? (
                          <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10">
                            <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />
                          </span>
                        ) : null}
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-[var(--admin-text)]">
                            {item.productName}
                          </span>
                          <span className="mt-0.5 block text-xs text-[var(--admin-muted)]">
                            {item.colorway} · {item.quantity} @ {formatNaira(item.unitPrice)}{' '}
                            {item.unitLabel}
                          </span>
                        </span>
                        <span className="shrink-0 font-semibold tabular-nums text-[var(--admin-text)]">
                          {formatNaira(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <dl className="mt-3 border-t border-[var(--admin-line)] pt-3 text-sm">
                    <div className="flex justify-between gap-3 text-[var(--admin-muted)]">
                      <dt>Subtotal</dt>
                      <dd className="tabular-nums">{formatNaira(order.subtotal)}</dd>
                    </div>
                    {order.discount > 0 ? (
                      <div className="mt-1 flex justify-between gap-3 text-[var(--admin-muted)]">
                        <dt>Volume discount</dt>
                        <dd className="tabular-nums">−{formatNaira(order.discount)}</dd>
                      </div>
                    ) : null}
                    <div className="mt-2 flex justify-between gap-3 font-bold text-[var(--admin-text)]">
                      <dt>Total due</dt>
                      <dd className="tabular-nums">{formatNaira(order.total)}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--admin-line)] pt-4">
                <p className="text-xs text-[var(--admin-muted)]">Payment is confirmed by bank transfer.</p>
                <StatusForm
                  action={updateOrderStatus}
                  hidden={{ orderId: order.id }}
                  value={order.status}
                  options={statusOptions}
                  label={`Status for order ${order.reference}`}
                />
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
