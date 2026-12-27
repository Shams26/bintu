import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Store console',
  description: 'Staff-only store console for Bint Aliyy Enterprise.',
  robots: { index: false, follow: false },
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-shell min-h-dvh">{children}</div>
}
