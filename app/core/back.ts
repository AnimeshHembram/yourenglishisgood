import { useCallback, useEffect, useRef } from 'react'

/** What the Android back button should do. The newest open thing answers first. */
const stack: { run: () => void }[] = []
export function useBack(run: () => void, on = true) {
  const latest = useRef(run)
  latest.current = run
  useEffect(() => {
    if (!on) return
    const entry = { run: () => latest.current() }
    stack.push(entry)
    return () => { stack.splice(stack.indexOf(entry), 1) }
  }, [on])
}
/** Returns false when nothing was open. */
export function goBack(): boolean {
  const top = stack[stack.length - 1]
  top?.run()
  return !!top
}

const HELD = 'held'
const held = () => window.history.state === HELD
/**
 * The browser's back button asks before throwing work away: while `on`, one extra step in the
 * history catches it. Returns what to call to really leave.
 */
export function useBrowserBack(on: boolean, ask: () => void): () => void {
  const latest = useRef({ on, ask })
  latest.current = { on, ask }
  useEffect(() => { if (on && !held()) window.history.pushState(HELD, '', window.location.href) }, [on])
  useEffect(() => {
    const page = window.location.hash
    const caught = () => {
      if (window.location.hash !== page || held()) return
      if (latest.current.on) { window.history.pushState(HELD, '', window.location.href); latest.current.ask() }
      // Nothing left to lose, so the extra step must not cost a second press.
      else window.history.back()
    }
    window.addEventListener('popstate', caught)
    return () => window.removeEventListener('popstate', caught)
  }, [])
  return useCallback(() => window.history.go(held() ? -2 : -1), [])
}
