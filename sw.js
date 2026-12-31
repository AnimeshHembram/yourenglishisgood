// Made by "npm run build" from app/sw.js.
// The phone app's own copy of itself. The build fills in the two names in capitals.
// Other projects can share this address, so only caches with this name are ever touched.
const NAME = 'your-english-is-good-'
const VERSION = 'fdac1e702d2fa84e'
const FILES = ["./","public/app.webmanifest","public/icon.svg","public/icon-192.png","public/apple-touch-icon.png"]
const HOME = new URL('./', self.registration.scope).href

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const fresh = await Promise.all(FILES.map((f) => fetch(f, { cache: 'reload' })))
    if (fresh.some((r) => !r.ok)) throw new Error('A file is missing')
    // For a few minutes after a release, a server can still send the old page. Keeping that would undo the update, so try again later.
    if (!(await fresh[0].clone().text()).includes(VERSION)) throw new Error('The page is not updated yet')
    const cache = await caches.open(NAME + VERSION)
    await Promise.all(fresh.map((r, i) => cache.put(new URL(FILES[i], HOME), r)))
  })())
})
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(NAME) && k !== NAME + VERSION) await caches.delete(k)
    await self.clients.claim()
  })())
})
// A new version waits until the person agrees, or until the app was closed, so a lesson is never cut off.
self.addEventListener('message', (e) => { if (e.data === 'take over') self.skipWaiting() })

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  const url = new URL(e.request.url)
  url.hash = url.search = ''
  if (url.href === `${HOME}index.html`) url.href = HOME
  if (!FILES.some((f) => new URL(f, HOME).href === url.href)) return
  // The copy comes first: the app opens at once, on any connection.
  e.respondWith(caches.open(NAME + VERSION).then((c) => c.match(url.href)).then((hit) => hit ?? fetch(e.request)))
})
