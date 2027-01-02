// Public application files only. Never intercept API traffic, case files or extraction.
const key = 'wayfinder-' + self.registration.scope + '-'
const cacheName = key + '1.2.2'
const files = ['Wayfinder.html', 'manifest.webmanifest', 'icon192.png', 'icon512.png']
const urls = files.map((x) => new URL(x, self.registration.scope).href)
const shell = urls[0]
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((c) => c.addAll(urls.map((u) => new Request(u, { cache: 'reload' }))))
      // The app is one file, so an open page is safe when the worker changes.
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(key) && k !== cacheName) await caches.delete(k)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = req.url === self.registration.scope ? shell : req.url
  if (req.method !== 'GET' || !urls.includes(url)) return
  event.respondWith(
    (async () => {
      try {
        // Ask the server each time. The host lets browsers reuse an old copy for ten minutes.
        return await fetch(req, { cache: 'no-cache' })
      } catch {
        const cached = await (await caches.open(cacheName)).match(url)
        return cached || Response.error()
      }
    })(),
  )
})
