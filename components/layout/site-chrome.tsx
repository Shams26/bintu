'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { BottomNav } from './bottom-nav'
import { DesktopHeader } from './desktop-header'
import { MobileTopBar } from './mobile-topbar'
import { SiteFooter } from './site-footer'
import { InstallAppPrompt } from '@/components/pwa/install-app-prompt'

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  if (pathname.startsWith('/admin26')) {
    return <>{children}</>
  }

  const isProduct = pathname.startsWith('/product/')
  const isBagFlow = pathname === '/bag' || pathname.startsWith('/checkout')

  return (
    <div className="flex min-h-dvh flex-col">
      <DesktopHeader />
      {!isProduct && !isBagFlow && (
        <MobileTopBar variant={pathname === '/' ? 'home' : 'compact'} />
      )}
      <main
        className={cn(
          'flex-1',
          isProduct
            ? 'pb-32 md:pb-0'
            : isBagFlow
              ? 'pb-10 md:pb-0'
              : 'pb-28 md:pb-0',
        )}
      >
        {children}
      </main>
      {!isProduct && !isBagFlow && <SiteFooter />}
      {!isProduct && !isBagFlow && <BottomNav />}
      <InstallAppPrompt />
    </div>
  )
}
