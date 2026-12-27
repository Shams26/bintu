'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Download, Share, X } from 'lucide-react'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
}

export function InstallAppPrompt() {
  const pathname = usePathname()
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [isIos, setIsIos] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (pathname.startsWith('/admin26') || isStandalone()) return

    const userAgent = window.navigator.userAgent.toLowerCase()
    const ios = /iphone|ipad|ipod/.test(userAgent) && !('MSStream' in window)
    setIsIos(ios)
    if (ios) setOpen(true)

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallEvent(event as BeforeInstallPromptEvent)
      setOpen(true)
    }
    const onInstalled = () => {
      setInstallEvent(null)
      setOpen(false)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [pathname])

  if (pathname.startsWith('/admin26') || (!installEvent && !isIos) || !open) return null

  async function install() {
    if (!installEvent) return
    await installEvent.prompt()
    const choice = await installEvent.userChoice
    if (choice.outcome === 'accepted') setOpen(false)
    setInstallEvent(null)
  }

  return (
    <aside className="fixed inset-x-4 bottom-20 z-50 mx-auto max-w-sm rounded-2xl border border-primary/20 bg-card p-4 shadow-2xl shadow-black/20 md:bottom-6 md:right-6 md:left-auto" aria-label="Install Bint Aliyy app">
      <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-3 rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label="Close install message">
        <X className="size-4" aria-hidden />
      </button>
      <div className="flex items-center gap-3 pr-5">
        <Image src="/icons/icon-192.png" alt="" width={48} height={48} className="rounded-xl" />
        <div>
          <p className="font-semibold">Install Bint Aliyy</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Save the store to your home screen for quick access.</p>
        </div>
      </div>
      {isIos ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Tap <Share className="mx-0.5 inline size-4 text-primary" aria-label="Share" /> Share, choose <span className="font-semibold text-foreground">Add to Home Screen</span>, then open Bint Aliyy from its new icon.
        </p>
      ) : (
        <button type="button" onClick={install} className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
          <Download className="size-4" aria-hidden />
          Install app
        </button>
      )}
    </aside>
  )
}
