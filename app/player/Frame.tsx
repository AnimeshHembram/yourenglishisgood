import { useEffect, type ReactNode } from 'react'
import { play, stop } from '../core/voice'

/** Every exercise has the same shape: a title, the work in the middle, and its buttons within reach of a thumb. */
export function Frame({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="step">
      <div className="work">{title && <h2>{title}</h2>}{children}</div>
      {actions && <div className="actions">{actions}</div>}
    </div>
  )
}
export function useAutoplay(text: string | undefined) {
  useEffect(() => {
    if (text) play(text)
    return stop
  }, [text])
}
