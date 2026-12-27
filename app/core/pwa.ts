import { useSyncExternalStore } from 'react'
import { apple, desktop, touch, type Updates, type UpdateState } from './device'

/**
 * The phone app: the website, installed from the browser. app/sw.js keeps a copy on the phone, so it opens offline.
 * None of this runs in the Windows app, or when index.html is opened with a double-click.
 */
const web = !desktop && typeof window !== 'undefined' && import.meta.env.MODE === 'single' && window.isSecureContext && window.location.protocol !== 'file:'
const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent

// Updates
let state: UpdateState = { kind: 'idle' }
let tell: (s: UpdateState) => void = () => {}
const show = (s: UpdateState) => { state = s; tell(s) }
let reg: ServiceWorkerRegistration | undefined
let looked = Date.now()
async function check() {
  if (!reg || state.kind === 'ready') return
  looked = Date.now()
  show({ kind: 'checking' })
  try {
    await reg.update()
    if (!reg.installing && !reg.waiting) show({ kind: 'current' })
  } catch { show({ kind: 'offline' }) }
}
export const webUpdates: Updates | undefined = web && 'serviceWorker' in navigator ? {
  watch: (f) => { tell = f; f(state) },
  check: () => void check(),
  install: () => {
    // The new copy takes over, and then the page opens again with it.
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
    reg?.waiting?.postMessage('take over')
  },
} : undefined

async function startUpdates() {
  // The very first copy is not an update.
  const ready = () => { if (reg?.waiting && navigator.serviceWorker.controller) show({ kind: 'ready' }) }
  reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
  ready()
  reg.addEventListener('updatefound', () => {
    const next = reg?.installing
    next?.addEventListener('statechange', () => { if (next.state === 'installed') ready(); else if (next.state === 'redundant' && state.kind === 'checking') show({ kind: 'idle' }) })
  })
  // An installed app can stay open for days, so look again when someone comes back to it.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.kind !== 'ready' && Date.now() - looked > 3_600_000) { looked = Date.now(); void reg?.update().catch(() => {}) } })
}

// Installing
interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
/** How this browser can install the app: its own window, steps to follow, or not at all. */
export type InstallWay = 'prompt' | 'iphone' | 'menu' | 'elsewhere'
let offer: InstallEvent | undefined
let installed = typeof window !== 'undefined' && (window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true)
const subs = new Set<() => void>()
const changed = () => subs.forEach((f) => f())
function way(): InstallWay | undefined {
  if (!web || installed) return undefined
  if (offer) return 'prompt'
  if (!touch) return undefined
  // Pages opened inside Instagram or Facebook cannot install anything.
  if (/Instagram|FBAN|FBAV|FB_IAB|; wv\)/.test(ua)) return 'elsewhere'
  return apple ? 'iphone' : 'menu'
}
export const useInstall = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, way)
export async function install() {
  const o = offer
  if (!o) return
  await o.prompt()
  // A browser lets each offer be used once. It makes a new one if the answer was no.
  await o.userChoice
  offer = undefined
  changed()
}
export function startPwa() {
  if (!web) return
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e as InstallEvent; changed() })
  window.addEventListener('appinstalled', () => { installed = true; offer = undefined; changed() })
  if (webUpdates) void startUpdates().catch(() => {})
}
