import Link from 'next/link'
import { ArrowUpRight, Banknote, Inbox, Package, Scissors } from 'lucide-react'
import { PageHeading, StatusChip, formatOrderDate } from '@/components/admin/admin-ui'
import { listAdminOrders, listAdminRequests } from '@/lib/admin/queries'
import { getCatalog } from '@/lib/storefront'
import { formatNaira } from '@/lib/format'
import { cn } from '@/lib/utils'

export default async function AdminDashboardPage() {
  const [catalog, orders, requests] = await Promise.all([
    getCatalog(),
    listAdminOrders(),
    listAdminRequests(),
  ])

  const pendingOrders = orders.filter((order) => order.status === 'pending')
  const orderValue = orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + order.total, 0)
  const newRequests = requests.filter((request) => request.status === 'new')
  const lowStock = [...catalog]
    .filter((product) => product.stock <= 10)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5)

  const stats = [
    {
      label: 'Pending orders',
      value: String(pendingOrders.length),
      hint: `${orders.length} in total`,
      href: '/admin26/orders',
      icon: Inbox,
      hot: pendingOrders.length > 0,
    },
    {
      label: 'Order value',
      value: formatNaira(orderValue),
      hint: 'Excludes cancelled orders',
      href: '/admin26/orders',
      icon: Banknote,
      hot: false,
    },
    {
      label: 'Products live',
      value: String(catalog.length),
      hint: lowStock.length > 0 ? `${lowStock.length} low on stock` : 'Stock levels healthy',
      href: '/admin26/products',
      icon: Package,
      hot: false,
    },
    {
      label: 'New requests',
      value: String(newRequests.length),
      hint: `${requests.length} in total`,
      href: '/admin26/requests',
      icon: Scissors,
      hot: newRequests.length > 0,
    },
  ]

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeading
        kicker="Overview"
        title="Counter at a glance"
        description="Orders waiting to be confirmed, fresh tailoring requests and the products that need restocking."
      />

      <section aria-label="Store totals" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className={cn(
                'admin-surface group flex flex-col p-4 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-brand)]',
                stat.hot && 'admin-surface-hot',
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-[var(--admin-muted)]">
                  {stat.label}
                </span>
                <span
                  className={cn(
                    'grid size-7 shrink-0 place-items-center rounded-lg border',
                    stat.hot
                      ? 'border-[rgba(226,179,60,0.4)] bg-[rgba(226,179,60,0.12)] text-[#f0cd75]'
                      : 'border-[var(--admin-line)] bg-white/[0.03] text-[var(--admin-brand)]',
                  )}
                >
                  <Icon className="size-3.5" aria-hidden />
                </span>
              </span>
              <span
                className={cn(
                  'mt-3 leading-none tracking-tight text-[var(--admin-text)] tabular-nums',
                  stat.label === 'Order value'
                    ? 'font-sans text-[1.375rem] font-extrabold md:text-[1.5rem]'
                    : 'font-serif text-[1.75rem] md:text-[2rem]',
                )}
              >
                {stat.value}
              </span>
              <span className="mt-1.5 text-[0.6875rem] leading-snug text-[var(--admin-muted)]">
                {stat.hint}
              </span>
            </Link>
          )
        })}
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
        <section className="admin-surface p-4 md:p-5" aria-labelledby="recent-orders-heading">
          <div className="flex items-center justify-between gap-3">
            <h2 id="recent-orders-heading" className="text-sm font-bold text-[var(--admin-text)]">
              Latest orders
            </h2>
            <Link
              href="/admin26/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--admin-brand)] hover:text-[#c391ff]"
            >
              View all
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-[var(--admin-line)] px-4 py-6 text-center text-sm text-[var(--admin-muted)]">
              No orders yet. Orders placed at checkout land here.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--admin-line)]">
              {orders.slice(0, 5).map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/admin26/orders#order-${order.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl px-1 py-3 transition hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-brand)]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[var(--admin-text)]">
                        {order.customerName}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[0.6875rem] text-[var(--admin-muted)]">
                        {order.reference} · {formatOrderDate(order.createdAt)}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm font-bold tabular-nums text-[var(--admin-text)]">
                        {formatNaira(order.total)}
                      </span>
                      <StatusChip status={order.status} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-col gap-4">
          <section className="admin-surface p-4 md:p-5" aria-labelledby="latest-requests-heading">
            <div className="flex items-center justify-between gap-3">
              <h2 id="latest-requests-heading" className="text-sm font-bold text-[var(--admin-text)]">
                Tailoring requests
              </h2>
              <Link
                href="/admin26/requests"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--admin-brand)] hover:text-[#c391ff]"
              >
                View all
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            </div>

            {requests.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-[var(--admin-line)] px-4 py-6 text-center text-sm text-[var(--admin-muted)]">
                No requests yet. The tailoring form feeds this list.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--admin-line)]">
                {requests.slice(0, 4).map((request) => (
                  <li key={request.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[var(--admin-text)]">
                        {request.customerName}
                      </span>
                      <StatusChip status={request.status} />
                    </div>
                    <p className="mt-1 truncate text-xs text-[var(--admin-muted)]">
                      {request.style || request.fabric || request.notes || 'Question for the desk'}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="admin-surface p-4 md:p-5" aria-labelledby="low-stock-heading">
            <h2 id="low-stock-heading" className="text-sm font-bold text-[var(--admin-text)]">
              Low stock
            </h2>
            {lowStock.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--admin-muted)]">
                Every product has more than ten units on hand.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2.5">
                {lowStock.map((product) => (
                  <li key={product.slug} className="flex items-center justify-between gap-3">
                    <Link
                      href={`/admin26/products/${product.slug}`}
                      className="min-w-0 truncate text-sm font-medium text-[var(--admin-text)] hover:text-[var(--admin-brand)]"
                    >
                      {product.name}
                    </Link>
                    <span
                      className={cn(
                        'shrink-0 rounded-full border px-2 py-0.5 text-[0.6875rem] font-semibold tabular-nums',
                        product.stock === 0
                          ? 'border-[rgba(240,96,63,0.45)] bg-[rgba(240,96,63,0.12)] text-[#ffb4a2]'
                          : 'border-[rgba(226,179,60,0.4)] bg-[rgba(226,179,60,0.12)] text-[#f0cd75]',
                      )}
                    >
                      {product.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
