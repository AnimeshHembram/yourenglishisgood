import { useState, useSyncExternalStore } from 'react'
import { desktop, type UpdateState } from '../core/device'
import { Icon } from './Icon'

let now: UpdateState = { kind: 'idle' }
const subs = new Set<() => void>()
desktop?.updates.watch((s) => { now = s; subs.forEach((f) => f()) })
const useUpdate = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => now)

/** Shown on the main pages only, so it never interrupts a lesson or a test. */
export function UpdateReady() {
  const s = useUpdate()
  const [later, setLater] = useState(false)
  if (s.kind !== 'ready' || later) return null
  return (
    <aside className="update" role="status">
      <Icon name="star" solid />
      <p><b>Version {s.version} is ready.</b> Your progress stays as it is.</p>
      <button className="primary" onClick={() => desktop!.updates.install()}>Restart now</button>
      <button onClick={() => setLater(true)}>Later</button>
    </aside>
  )
}
/** The version and the update button on the settings page. */
export function AboutApp() {
  const s = useUpdate()
  if (!desktop) return null
  const text = {
    idle: 'New versions are found and downloaded by themselves.',
    checking: 'Looking for a new version...',
    current: 'You have the newest version.',
    offline: 'Could not look for updates. Check your internet connection. Everything else works without one.',
    downloading: s.kind === 'downloading' ? `Downloading a new version, ${s.percent}% done.` : '',
    ready: s.kind === 'ready' ? `Version ${s.version} is ready. It is installed when you close the app.` : '',
  }[s.kind]
  return (
    <section><h2>This app</h2>
      <p>Version {desktop.version}. <span role="status">{text}</span></p>
      <div className="row start">{s.kind === 'ready'
        ? <button className="primary" onClick={() => desktop!.updates.install()}>Restart now</button>
        : <button disabled={s.kind === 'checking' || s.kind === 'downloading'} onClick={() => desktop!.updates.check()}>Check for updates</button>}</div>
    </section>
  )
}
