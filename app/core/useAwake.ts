import { useEffect } from 'react'

/** Keeps a phone's screen on, so it does not go dark in the middle of a timed test. */
export function useAwake(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | undefined
    let over = false
    const hold = () => { if (!document.hidden) navigator.wakeLock.request('screen').then((l) => { if (over) void l.release(); else lock = l }).catch(() => { /* a low battery can refuse it */ }) }
    hold()
    // The phone lets go when the app is hidden.
    document.addEventListener('visibilitychange', hold)
    return () => { over = true; document.removeEventListener('visibilitychange', hold); void lock?.release() }
  }, [on])
}
