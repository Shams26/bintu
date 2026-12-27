import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Bint Aliyy Enterprise — Premium Fabrics & Modest Fashion',
    short_name: 'Bint Aliyy',
    description:
      'Shop premium velvets, crepes, linens and sewing supplies from Bint Aliyy Enterprise, Lagos.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f4f2f7',
    theme_color: '#f4f2f7',
    lang: 'en',
    dir: 'ltr',
    categories: ['shopping', 'lifestyle'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Shop fabrics', short_name: 'Shop', url: '/shop', description: 'Browse all fabrics & supplies' },
      { name: 'Search', short_name: 'Search', url: '/search', description: 'Search the catalogue' },
      { name: 'Shopping Bag', short_name: 'Bag', url: '/bag', description: 'Review your bag' },
    ],
  }
}
