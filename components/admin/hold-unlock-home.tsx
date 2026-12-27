'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAdminUnlock } from '@/components/admin/admin-gate'
import { cn } from '@/lib/utils'

export const ADMIN_HOLD_MS = 3000

type Phase = 'idle' | 'arming' | 'ready'

interface HoldUnlockHomeProps {
  href: string
  className?: string
  activeClassName?: string
  /** Applied once the hold begins, so the control can adopt the brand colour. */
  holdingClassName?: string
  fillClassName?: string
  ariaLabel?: string
  ariaCurrent?: 'page'
  children: ReactNode
}

/**
 * A normal navigation link that doubles as the admin entry point: holding it
 * for three seconds fills it with the brand colour and opens the passcode prompt.
 */
export function HoldUnlockHome({
  href,
  className,
  activeClassName,
  holdingClassName = 'text-primary-foreground',
  fillClassName = 'bg-gradient-to-r from-primary to-brand',
  ariaLabel,
  ariaCurrent,
  children,
}: HoldUnlockHomeProps) {
  const router = useRouter()
  const { isOpen, openUnlock } = useAdminUnlock()
  const [phase, setPhase] = useState<Phase>('idle')
  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)
  const completedRef = useRef(false)
  const fillRef = useRef<HTMLSpanElement>(null)

  const paint = useCallback((progress: number) => {
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleX(${progress})`
    }
  }, [])

  const cancelFrame = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const reset = useCallback(() => {
    cancelFrame()
    completedRef.current = false
    paint(0)
    setPhase('idle')
  }, [cancelFrame, paint])

  const beginHold = useCallback(() => {
    if (completedRef.current || rafRef.current !== null) return
    startRef.current = performance.now()
    setPhase('arming')

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startRef.current) / ADMIN_HOLD_MS)
      paint(progress)
      if (progress >= 1) {
        rafRef.current = null
        completedRef.current = true
        setPhase('ready')
        openUnlock()
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [openUnlock, paint])

  const releaseHold = useCallback(() => {
    if (completedRef.current) return
    reset()
  }, [reset])

  // Clear the brand state as soon as the prompt closes, ready for a normal tap.
  useEffect(() => {
    if (!isOpen) reset()
  }, [isOpen, reset])

  useEffect(() => cancelFrame, [cancelFrame])

  const illuminated = phase !== 'idle'

  return (
    <Link
      href={href}
      draggable={false}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      onPointerDown={(event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return
        beginHold()
      }}
      onPointerUp={releaseHold}
      onPointerLeave={releaseHold}
      onPointerCancel={releaseHold}
      onContextMenu={(event) => {
        if (illuminated) event.preventDefault()
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        if (!event.repeat) beginHold()
      }}
      onKeyUp={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        if (completedRef.current) return
        reset()
        router.push(href)
      }}
      onClick={(event) => {
        if (completedRef.current) {
          event.preventDefault()
          return
        }
        if (phase === 'arming') reset()
      }}
      className={cn(
        'relative isolate touch-none select-none overflow-hidden [-webkit-touch-callout:none]',
        'transition-[background-color,color,box-shadow,transform] duration-200',
        illuminated && 'scale-[1.03]',
        className,
        ariaCurrent === 'page' && activeClassName,
        illuminated && holdingClassName,
        phase === 'ready' && 'ring-2 ring-brand/70',
      )}
    >
      <span
        ref={fillRef}
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 z-0 origin-left scale-x-0 rounded-[inherit]',
          fillClassName,
        )}
      />
      <span className="relative z-10 inline-flex items-center gap-1">{children}</span>
    </Link>
  )
}
