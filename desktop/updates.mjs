import { app } from 'electron'
import updater from 'electron-updater'

const HOUR = 3_600_000
/**
 * Looks for a new release on GitHub when the app opens and every six hours, and downloads it quietly.
 * It is installed when the person chooses Restart now, or by itself when they close the app.
 */
export function startUpdates(tell) {
  const { autoUpdater } = updater
  let state = { kind: 'idle' }
  let asked = false
  const set = (s) => { state = s; tell(s) }
  const check = (byHand) => {
    if (state.kind === 'ready' || state.kind === 'downloading' || state.kind === 'checking') return
    asked = byHand
    if (!app.isPackaged) { if (byHand) set({ kind: 'current' }); return }
    set({ kind: 'checking' })
    // The error event below says what went wrong.
    autoUpdater.checkForUpdates().catch(() => {})
  }
  autoUpdater.on('update-available', () => set({ kind: 'downloading', percent: 0 }))
  autoUpdater.on('download-progress', (p) => set({ kind: 'downloading', percent: Math.round(p.percent) }))
  autoUpdater.on('update-not-available', () => set({ kind: asked ? 'current' : 'idle' }))
  autoUpdater.on('update-downloaded', (info) => set({ kind: 'ready', version: info.version }))
  // Having no internet is normal here, so only someone who pressed the button hears about it.
  autoUpdater.on('error', (e) => { console.error('Update:', e.message); if (state.kind !== 'ready') set({ kind: asked ? 'offline' : 'idle' }) })
  if (app.isPackaged) {
    setTimeout(() => check(false), 3000)
    setInterval(() => check(false), 6 * HOUR)
  }
  return { state: () => state, check: () => check(true), install: () => { if (state.kind === 'ready') autoUpdater.quitAndInstall(true, true) } }
}
