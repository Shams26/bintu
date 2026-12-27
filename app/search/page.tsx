import type { Metadata } from 'next'
import { SearchView } from '@/components/search/search-view'
import { getCatalog } from '@/lib/storefront'

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search velvets, crepes, linens and sewing supplies at Bint Aliyy Enterprise.',
}

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams
  const catalog = await getCatalog()
  return (
    <SearchView
      catalogue={catalog}
      initialQuery={typeof q === 'string' ? q.slice(0, 80) : ''}
    />
  )
}
