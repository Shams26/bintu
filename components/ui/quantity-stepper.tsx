'use client'

import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuantityStepperProps {
  value: number
  min?: number
  max: number
  onChange: (value: number) => void
  label?: string
  size?: 'sm' | 'md'
  className?: string
}

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

export function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  label = 'quantity',
  size = 'sm',
  className,
}: QuantityStepperProps) {
  const buttonSize = size === 'sm' ? 'size-8' : 'size-10'
  const iconSize = size === 'sm' ? 'size-3.5' : 'size-4'

  return (
    <div
      role="group"
      aria-label={`Adjust ${label}`}
      className={cn('inline-flex shrink-0 items-center gap-1 rounded-full', className)}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
        className={cn(
          buttonSize,
          'grid place-items-center rounded-full bg-secondary text-foreground transition hover:bg-secondary/70 active:scale-95 disabled:opacity-40 disabled:active:scale-100',
          focusRing,
        )}
      >
        <Minus className={iconSize} strokeWidth={2.4} aria-hidden />
      </button>
      <span
        aria-live="polite"
        className={cn(
          'text-center font-bold tabular-nums',
          size === 'sm' ? 'min-w-7 text-sm' : 'min-w-9 text-base',
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
        className={cn(
          buttonSize,
          'grid place-items-center rounded-full bg-foreground text-background transition hover:bg-foreground/90 active:scale-95 disabled:opacity-40 disabled:active:scale-100',
          focusRing,
        )}
      >
        <Plus className={iconSize} strokeWidth={2.4} aria-hidden />
      </button>
    </div>
  )
}
