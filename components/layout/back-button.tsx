'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { iconButton } from '@/lib/ui'
import { cn } from '@/lib/utils'

export function BackButton({
  className,
  fallbackHref = '/',
  label = 'Go back',
}: {
  className?: string
  fallbackHref?: string
  label?: string
}) {
  const router = useRouter()

  const handleClick = () => {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push(fallbackHref)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      className={cn(iconButton, className)}
    >
      <ArrowLeft className="size-5" strokeWidth={1.9} aria-hidden />
    </button>
  )
}
