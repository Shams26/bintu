import { Phone } from 'lucide-react'
import { PageHeading, StatusChip, formatOrderDate } from '@/components/admin/admin-ui'
import { StatusForm } from '@/components/admin/status-form'
import { REQUEST_STATUSES, listAdminRequests } from '@/lib/admin/queries'
import { updateRequestStatus } from '@/lib/actions/admin-store'

const statusOptions = REQUEST_STATUSES.map((status) => ({
  value: status,
  label: status.charAt(0).toUpperCase() + status.slice(1),
}))

const kindLabels: Record<string, string> = {
  tailoring: 'Tailoring',
  custom: 'Custom design',
  question: 'Question',
}

export default async function AdminRequestsPage() {
  const requests = await listAdminRequests()
  const freshCount = requests.filter((request) => request.status === 'new').length
  const sorted = [
    ...requests.filter((request) => request.status === 'new'),
    ...requests.filter((request) => request.status !== 'new'),
  ]

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeading
        kicker="Tailoring desk"
        title="Requests"
        description={
          freshCount > 0
            ? `${freshCount} new ${freshCount === 1 ? 'request needs' : 'requests need'} a call back.`
            : 'Every request has been picked up. New tailoring forms arrive here instantly.'
        }
      />

      {sorted.length === 0 ? (
        <p className="admin-surface px-5 py-10 text-center text-sm text-[var(--admin-muted)]">
          No tailoring requests yet. Submissions from the tailoring page will appear here.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {sorted.map((request) => (
            <article
              key={request.id}
              className="admin-surface p-4 md:p-5"
              aria-label={`${kindLabels[request.kind] ?? 'Tailoring'} request from ${request.customerName}`}
            >
              <header className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--admin-text)]">
                    {request.customerName}
                  </p>
                  <a
                    href={`tel:${request.customerPhone.replace(/[^0-9+]/g, '')}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--admin-brand)] hover:text-[#c391ff]"
                  >
                    <Phone className="size-3.5" aria-hidden />
                    {request.customerPhone}
                  </a>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end sm:gap-1.5">
                  <StatusChip status={request.status} />
                  <span className="text-[0.6875rem] text-[var(--admin-muted)]">
                    {kindLabels[request.kind] ?? request.kind} · {formatOrderDate(request.createdAt)}
                  </span>
                </div>
              </header>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                {request.style ? (
                  <div>
                    <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-[var(--admin-muted)]">
                      Style
                    </dt>
                    <dd className="mt-1 leading-relaxed text-[var(--admin-text)]">{request.style}</dd>
                  </div>
                ) : null}
                {request.fabric ? (
                  <div>
                    <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-[var(--admin-muted)]">
                      Fabric
                    </dt>
                    <dd className="mt-1 leading-relaxed text-[var(--admin-text)]">{request.fabric}</dd>
                  </div>
                ) : null}
                {request.measurements ? (
                  <div className="sm:col-span-2">
                    <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-[var(--admin-muted)]">
                      Measurements
                    </dt>
                    <dd className="mt-1 whitespace-pre-line leading-relaxed text-[var(--admin-text)]">
                      {request.measurements}
                    </dd>
                  </div>
                ) : null}
                {request.notes ? (
                  <div className="sm:col-span-2">
                    <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-[var(--admin-muted)]">
                      Notes
                    </dt>
                    <dd className="mt-1 whitespace-pre-line leading-relaxed text-[var(--admin-muted)]">
                      {request.notes}
                    </dd>
                  </div>
                ) : null}
              </dl>

              <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--admin-line)] pt-4">
                <p className="text-xs text-[var(--admin-muted)]">
                  Quotes are agreed by phone before any fabric is cut.
                </p>
                <StatusForm
                  action={updateRequestStatus}
                  hidden={{ requestId: request.id }}
                  value={request.status}
                  options={statusOptions}
                  label={`Status for request from ${request.customerName}`}
                />
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
