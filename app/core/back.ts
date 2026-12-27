import { useEffect, useRef } from 'react'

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
