import type { Metadata } from 'next'
import { CheckoutView } from '@/components/bag/checkout-view'
import { getStoreSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Review your Bint Aliyy order before bank-transfer payment.',
}

export default async function CheckoutPage() {
  const settings = await getStoreSettings()
  return <CheckoutView settings={settings} />
}
