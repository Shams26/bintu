import type { Metadata } from 'next'
import { BagView } from '@/components/bag/bag-view'

export const metadata: Metadata = {
  title: 'Shopping Bag',
  description: 'Review the fabrics and sewing supplies in your Bint Aliyy bag.',
}

export default function BagPage() {
  return <BagView />
}
