import type { ReactNode } from 'react'

/** English written on the four ruled lines of a school handwriting book. */
export function Ruled({ children, size, as: As = 'p' }: { children: ReactNode; size?: 'letter' | 'word' | 'line'; as?: 'p' | 'div' }) {
  return <As className={`ruled ${size ?? 'word'}`}><span>{children}</span></As>
}
export const sizeFor = (s: string) => (s.length <= 2 ? 'letter' : s.length <= 16 ? 'word' : 'line')
export function Bar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.min(1, value) * 100)
  return <div className="bar" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>
}
