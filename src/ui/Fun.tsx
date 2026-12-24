import type React from 'react'
import { useEffect, useMemo, useState } from 'react'

export type Mood = 'happy' | 'cheer' | 'oops' | 'think'
const MOUTH: Record<Mood, string> = { happy: 'M41 65q9 8 18 0', cheer: 'M39 62q11 17 22 0z', oops: 'M43 69q7-6 14 0', think: 'M45 67h11' }
const ARMS: Record<Mood, [string, string]> = {
  happy: ['M28 68q-12 4-13 15', 'M72 68q12 4 13 15'], cheer: ['M28 66Q14 58 11 42', 'M72 66q14-8 17-24'],
  oops: ['M28 70q-9 8-8 18', 'M72 70q9 8 8 18'], think: ['M28 68q-12 4-13 15', 'M72 72q10 4 2-8L62 74'],
}
/** Pip, a pencil who comes along for the lessons. */
export function Pip({ mood = 'happy', size = 120 }: { mood?: Mood; size?: number }) {
  return (
    <svg className={`pip ${mood}`} width={size} height={size * 1.3} viewBox="0 0 100 130" aria-hidden="true">
      <g className="pip-body" strokeLinecap="round" strokeLinejoin="round">
        {ARMS[mood].map((d) => <path key={d} d={d} fill="none" stroke="var(--ink)" strokeWidth="5" />)}
        <path d="M28 24V16q0-10 10-10h24q10 0 10 10v8z" fill="#ff8fa3" />
        <path d="M28 22h44v12H28z" fill="#b9c6dc" /><path d="M28 28h44" stroke="#8d9cb8" strokeWidth="2.5" />
        <path d="M28 34h44v56H28z" fill="#ffc531" /><path d="M59 34h13v56H59z" fill="#f2a900" />
        <path d="M28 90h44L50 126z" fill="#ffe3bd" /><path d="M42.5 113.5h15L50 126z" fill="#1a2338" />
        <g className="pip-eyes" fill="#fff"><circle cx="41" cy="52" r="8.5" /><circle cx="60" cy="52" r="8.5" />
          <g fill="#1a2338"><circle cx={mood === 'think' ? 44 : 42} cy={mood === 'think' ? 49 : 53} r="4.2" /><circle cx={mood === 'think' ? 63 : 59} cy={mood === 'think' ? 49 : 53} r="4.2" /></g></g>
        <path d={MOUTH[mood]} fill={mood === 'cheer' ? '#b3263f' : 'none'} stroke="#1a2338" strokeWidth="3.5" />
      </g>
    </svg>
  )
}
export function Says({ children, mood, size }: { children: React.ReactNode; mood?: Mood; size?: number }) {
  return <div className="says"><Pip mood={mood} size={size ?? 92} /><div className="bubble">{children}</div></div>
}
const COLORS = ['#ffc531', '#ff6b81', '#3b82f6', '#22b07d', '#a56bf5']
export function Confetti() {
  const bits = useMemo(() => Array.from({ length: 60 }, (_, i) => ({
    left: `${Math.random() * 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${Math.random() * 0.7}s`, animationDuration: `${1.8 + Math.random() * 1.6}s`,
    '--spin': `${Math.random() * 900 - 450}deg`, '--drift': `${Math.random() * 160 - 80}px`,
  }) as React.CSSProperties), [])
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
