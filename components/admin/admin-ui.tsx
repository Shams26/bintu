import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const toneByStatus: Record<string, string> = {
  pending: 'border-[rgba(226,179,60,0.45)] bg-[rgba(226,179,60,0.14)] text-[#f0cd75]',
  new: 'border-[rgba(226,179,60,0.45)] bg-[rgba(226,179,60,0.14)] text-[#f0cd75]',
  confirmed: 'border-[rgba(168,85,247,0.5)] bg-[rgba(168,85,247,0.16)] text-[#d9b3ff]',
  contacted: 'border-[rgba(168,85,247,0.5)] bg-[rgba(168,85,247,0.16)] text-[#d9b3ff]',
  packed: 'border-[rgba(69,209,155,0.4)] bg-[rgba(69,209,155,0.12)] text-[#8fe8c4]',
  quoted: 'border-[rgba(69,209,155,0.4)] bg-[rgba(69,209,155,0.12)] text-[#8fe8c4]',
  delivered: 'border-[rgba(69,209,155,0.55)] bg-[rgba(69,209,155,0.18)] text-[#8fe8c4]',
  closed: 'border-white/10 bg-white/5 text-[var(--admin-muted)]',
  cancelled: 'border-[rgba(240,96,63,0.45)] bg-[rgba(240,96,63,0.12)] text-[#ffb4a2]',
}

export function StatusChip({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full border px-2.5 text-[0.6875rem] font-semibold capitalize tracking-wide',
        toneByStatus[status] ?? toneByStatus.closed,
        className,
      )}
    >
      {status}
    </span>
  )
}

export function PageHeading({
  kicker,
  title,
  description,
  action,
}: {
  kicker: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="admin-kicker">{kicker}</p>
        <h1 className="mt-1.5 font-serif text-[1.75rem] leading-none text-[var(--admin-text)] md:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2.5 max-w-xl text-pretty text-sm leading-relaxed text-[var(--admin-muted)]">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function AdminNotice({
  tone = 'success',
  children,
}: {
  tone?: 'success' | 'error'
  children: ReactNode
}) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-2xl border px-4 py-3 text-sm leading-snug',
        tone === 'success'
          ? 'border-[rgba(69,209,155,0.35)] bg-[rgba(69,209,155,0.1)] text-[#9ff0d1]'
          : 'border-[rgba(240,96,63,0.4)] bg-[rgba(240,96,63,0.12)] text-[#ffb9a8]',
      )}
    >
      {children}
    </p>
  )
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Lagos',
})

export function formatOrderDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${dateFormatter.format(date)} WAT`
}
