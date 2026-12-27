import Link from 'next/link'
import { cn } from '@/lib/utils'

export function SectionHeading({
  title,
  href,
  linkLabel = 'See All',
  id,
  className,
}: {
  title: string
  href?: string
  linkLabel?: string
  id?: string
  className?: string
}) {
  return (
    <div className={cn('mb-2.5 flex items-end justify-between gap-4 md:mb-4', className)}>
      <h2 id={id} className="text-base font-bold leading-tight tracking-tight md:text-xl">
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="shrink-0 rounded-sm text-[0.75rem] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  )
}
