// Keeps a copy of the website so it opens offline. The build fills in the two names in capitals.
const CACHE = 'your-english-is-good-__VERSION__'
const FILES = __FILES__

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('your-english-is-good-') && k !== CACHE) await caches.delete(k)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  // The page itself comes from the network when there is one, so updates arrive at once. Its files never change under the same name.
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(async () => (await caches.match('./')) ?? Response.error()))
  else e.respondWith(caches.match(e.request).then((hit) => hit ?? fetch(e.request)))
})
