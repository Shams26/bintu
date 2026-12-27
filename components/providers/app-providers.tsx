'use client'

import { MotionConfig } from 'motion/react'
import { Toaster } from 'sonner'
import type { ReactNode } from 'react'
import type { Product } from '@/lib/catalog'
import { AdminGateProvider } from '@/components/admin/admin-gate'
import { CartProvider } from './cart-provider'

export function AppProviders({
  catalogue,
  children,
}: {
  catalogue: Product[]
  children: ReactNode
}) {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider catalogue={catalogue}>
        <AdminGateProvider>
          {children}
          <Toaster
            position="top-center"
            duration={2200}
            toastOptions={{
              style: {
                background: 'var(--foreground)',
                color: 'var(--background)',
                border: 'none',
                borderRadius: '999px',
                padding: '0.65rem 1.15rem',
                fontSize: '0.8125rem',
                fontWeight: 500,
              },
            }}
          />
        </AdminGateProvider>
      </CartProvider>
    </MotionConfig>
  )
}
