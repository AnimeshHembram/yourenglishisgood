import { useEffect, useMemo, useState, type CSSProperties } from 'react'

const COLORS = ['#2563eb', '#93b1f5', '#111827', '#60a5fa', '#d1d5db']
export function Confetti() {
  const bits = useMemo(() => Array.from({ length: 60 }, (_, i) => ({
    left: `${Math.random() * 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${Math.random() * 0.7}s`, animationDuration: `${1.8 + Math.random() * 1.6}s`,
    '--spin': `${Math.random() * 900 - 450}deg`, '--drift': `${Math.random() * 160 - 80}px`,
  }) as CSSProperties), [])
  return <div className="confetti" aria-hidden="true">{bits.map((s, i) => <i key={i} style={s} />)}</div>
}
/** A number that counts up to its value. */
export function Count({ to }: { to: number }) {
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [n, setN] = useState(still ? to : 0)
  useEffect(() => {
    if (still) { setN(to); return }
    const from = performance.now()
    let id = requestAnimationFrame(function step(t) { const p = Math.min(1, Math.max(0, (t - from) / 700)); setN(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) id = requestAnimationFrame(step) })
    return () => cancelAnimationFrame(id)
  }, [to, still])
  return <><span aria-hidden="true">{n}</span><span className="sr">{to}</span></>
}
