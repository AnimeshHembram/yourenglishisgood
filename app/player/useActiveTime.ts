import { useEffect, useRef } from 'react'

/** Counts seconds while the page is visible and the learner is doing something. */
export function useActiveTime(running: boolean, idle = 60_000) {
  const seconds = useRef(0)
  useEffect(() => {
    if (!running) return
    let last = Date.now()
    const touch = () => { last = Date.now() }
    const events = ['pointerdown', 'keydown', 'scroll'] as const
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }))
    const t = setInterval(() => { if (!document.hidden && Date.now() - last < idle) seconds.current++ }, 1000)
    return () => { clearInterval(t); events.forEach((e) => window.removeEventListener(e, touch)) }
  }, [running, idle])
  return seconds
}
