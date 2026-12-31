import { useSyncExternalStore } from 'react'
import { desktop, type UpdateState } from '../core/device'
import { webUpdates } from '../core/pwa'
import { Icon } from './Icon'

const updates = desktop?.updates ?? webUpdates
let now: UpdateState = { kind: 'idle' }
/** Remembered until the app is closed, so it does not ask again after every lesson. */
let later = false
const subs = new Set<() => void>()
const tell = () => subs.forEach((f) => f())
updates?.watch((s) => { now = { ...s }; tell() })
export const INSTALL_NOW = desktop ? 'Restart now' : 'Update now'
export const installUpdate = () => updates?.install()
export const useUpdate = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => now)

/** Shown on the main pages only, so it never interrupts a lesson or a test. */
export function UpdateReady() {
  const s = useUpdate()
  if (s.kind !== 'ready' || later) return null
  return (
    <aside className="update" role="status">
      <Icon name="star" solid />
      <p><b>{s.version ? `Version ${s.version}` : 'A new version'} is ready.</b> Your progress stays as it is.</p>
      <button className="primary" onClick={installUpdate}>{INSTALL_NOW}</button>
      <button onClick={() => { later = true; now = { ...now }; tell() }}>Later</button>
    </aside>
  )
}
/** The version and the update button on the settings page. */
export function AboutApp() {
  const s = useUpdate()
  if (!updates) return null
  const text = {
    idle: 'New versions are found and downloaded by themselves.',
    checking: 'Looking for a new version...',
    current: 'You have the newest version.',
    offline: 'Could not look for updates. Check your internet connection. Everything else works without one.',
    downloading: s.kind === 'downloading' ? `Downloading a new version, ${s.percent}% done.` : '',
    ready: s.kind === 'ready' ? `${s.version ? `Version ${s.version}` : 'A new version'} is ready. It is installed when you close the app.` : '',
  }[s.kind]
  return (
    <section><h2>This app</h2>
      <p>Version {desktop?.version ?? __APP_VERSION__}. <span role="status">{text}</span></p>
      <div className="row start">{s.kind === 'ready'
        ? <button className="primary" onClick={installUpdate}>{INSTALL_NOW}</button>
        : <button disabled={s.kind === 'checking' || s.kind === 'downloading'} onClick={() => updates!.check()}>Check for updates</button>}</div>
    </section>
  )
}
