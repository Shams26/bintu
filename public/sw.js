// Next.js framework chunks are content-hashed and should be managed by the
// browser/Next.js cache, not by this service worker. Keeping them in a
// cache-first PWA cache can make a new deployment load an old module graph.
const VERSION = 'v3'
const PAGE_CACHE = `bint-aliyy-pages-${VERSION}`
const ASSET_CACHE = `bint-aliyy-assets-${VERSION}`
const OFFLINE_URL = '/offline'
const PRECACHE_PAGES = ['/', OFFLINE_URL, '/manifest.webmanifest']
const PRECACHE_ASSETS = [
  '/brand/logo-mark.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/images/promo-silk.jpg',
  '/images/fabric-navy-velvet.jpg',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(PAGE_CACHE).then((cache) => cache.addAll(PRECACHE_PAGES)),
      caches.open(ASSET_CACHE).then((cache) => cache.addAll(PRECACHE_ASSETS)),
    ]).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== PAGE_CACHE && key !== ASSET_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_next/data/')) return

  // Page navigations: network first, cached copy as fallback, offline shell last.
  if (request.mode === 'navigate') {
    // Bag, checkout and the admin console stay network-only so private
    // order details and staff pages are never written to the cache.
    const isPrivate =
      url.pathname.startsWith('/bag') ||
      url.pathname.startsWith('/checkout') ||
      url.pathname.startsWith('/admin26')

    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && !isPrivate) {
            const copy = response.clone()
            caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy))
          }
          return response
        })
        .catch(async () => {
          if (!isPrivate) {
            const cached = await caches.match(request)
            if (cached) return cached
          }
          const offline = await caches.match(OFFLINE_URL)
          return offline || Response.error()
        }),
    )
    return
  }

  // Public static assets: serve from cache, refresh in the background.
  const isAsset =
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/brand/') ||
    url.pathname.startsWith('/_next/image')

  if (isAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone()
              caches.open(ASSET_CACHE).then((cache) => cache.put(request, copy))
            }
            return response
          })
          .catch(() => cached)
        return cached || network
      }),
    )
  }
})
