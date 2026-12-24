import { useSyncExternalStore } from 'react'

interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
let event: InstallEvent | undefined
let done = false
const subs = new Set<() => void>()
const ping = () => subs.forEach((f) => f())
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); event = e as InstallEvent; ping() })
window.addEventListener('appinstalled', () => { event = undefined; done = true; ping() })

const installed = () => done || window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
export type InstallState = 'installed' | 'ready' | 'manual'
export function useInstall(): InstallState {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => (installed() ? 'installed' : event ? 'ready' : 'manual'))
}
export async function install() {
  if (!event) return
  await event.prompt()
  await event.userChoice
  event = undefined
  ping()
}
