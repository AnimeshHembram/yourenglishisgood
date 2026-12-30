import { useSyncExternalStore } from 'react'
import { STOPPED } from '../plans'
import { PUBLIC_KEY } from '../public-key'
import { dayKey, get, set, save, watch } from './store'

/* A key is a signed note: "this person has the paid plan until this day". The app checks the signature by itself,
   so it works without the internet, an account or a server. Only the private key on Animesh's computer can sign one. */
export interface Licence { id: string; name: string; /** The last day it works. None means for life. */ until?: string }
export type Checked = { ok: true; licence: Licence } | { ok: false; why: 'wrong' | 'stopped' | 'unable' }

const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
/** Mail programs break long lines and add spaces, so those are ignored. */
export const tidy = (key: string) => key.replace(/\s+/g, '')

export async function checkKey(key: string, pub = PUBLIC_KEY, stopped = STOPPED): Promise<Checked> {
  const m = tidy(key).match(/^PLUS\.([\w-]+)\.([\w-]+)$/)
  if (!m || !pub) return { ok: false, why: 'wrong' }
  if (!globalThis.crypto?.subtle) return { ok: false, why: 'unable' }
  try {
    const k = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
    if (!(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, bytes(m[2]), new TextEncoder().encode(m[1])))) return { ok: false, why: 'wrong' }
    const j = JSON.parse(new TextDecoder().decode(bytes(m[1]))) as Partial<Licence>
    if (typeof j.id !== 'string' || typeof j.name !== 'string' || (j.until !== undefined && !/^\d{4}-\d\d-\d\d$/.test(j.until))) return { ok: false, why: 'wrong' }
    if (stopped.includes(j.id)) return { ok: false, why: 'stopped' }
    return { ok: true, licence: { id: j.id, name: j.name, ...(j.until && { until: j.until }) } }
  } catch { return { ok: false, why: 'wrong' } }
}

let licence: Licence | undefined
let seen: string | undefined
const subs = new Set<() => void>()
async function refresh() {
  const key = get().licence
  if (key === seen) return
  seen = key
  const r = key ? await checkKey(key) : undefined
  // A newer key may have arrived while this one was being checked.
  if (key !== seen) return
  licence = r?.ok ? r.licence : undefined
  subs.forEach((f) => f())
}
/** Checks the saved key when the app opens, and again when a backup or another tab brings a different one. */
export function startLicence() { void refresh(); watch(() => void refresh()) }

export const running = (l: Licence | undefined, today = dayKey()) => !!l && (!l.until || l.until >= today)
export const isPlus = () => running(licence)
/** The key in use, also when its time is over. */
export const useLicence = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => licence)

/** Turns the paid plan on. A key that does not work changes nothing. */
export async function activate(key: string): Promise<Checked> {
  const r = await checkKey(key)
  if (r.ok && running(r.licence)) { set((s) => ({ ...s, licence: tidy(key) })); save(); await refresh() }
  return r
}
export function dropKey() { set(({ licence: _, ...s }) => s); save() }
