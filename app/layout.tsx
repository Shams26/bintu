import type { Metadata, Viewport } from 'next'
import { Instrument_Serif, Plus_Jakarta_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { AppProviders } from '@/components/providers/app-providers'
import { SiteChrome } from '@/components/layout/site-chrome'
import { ServiceWorkerRegister } from '@/components/pwa/service-worker-register'
import { getCatalog } from '@/lib/storefront'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
})

const instrument = Instrument_Serif({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-instrument',
  display: 'swap',
})

const deploymentHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL
const siteUrl = deploymentHost ? `https://${deploymentHost}` : 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Bint Aliyy Enterprise — Premium Fabrics & Modest Fashion',
    template: '%s · Bint Aliyy Enterprise',
  },
  description:
    'Shop premium velvets, crepes, linens and sewing supplies from Bint Aliyy Enterprise in Lagos — mill-direct prices, 10% off 3+ yards, and custom tailoring made to measure.',
  applicationName: 'Bint Aliyy',
  appleWebApp: {
    capable: true,
    title: 'Bint Aliyy',
    statusBarStyle: 'default',
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Bint Aliyy Enterprise — Premium Fabrics & Modest Fashion',
    description:
      'Mill-direct velvets, crepes, linens and sewing supplies, plus custom tailoring made to measure.',
    siteName: 'Bint Aliyy Enterprise',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1024,
        height: 1024,
        alt: "Bintu'Aliyy Wears — Your Modesty, Your Elegance",
      },
    ],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light',
  themeColor: '#f4f2f7',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const catalogue = await getCatalog()

  return (
    <html lang="en" suppressHydrationWarning className={`${jakarta.variable} ${instrument.variable} bg-background`}>
      <body suppressHydrationWarning className="min-h-dvh bg-background font-sans text-foreground">
        <AppProviders catalogue={catalogue}>
          <SiteChrome>{children}</SiteChrome>
        </AppProviders>
        <ServiceWorkerRegister />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
