import { useMemo, useState } from 'react'
import { sfx } from '../core/effects'
import { shuffle } from '../core/exercises'
import { Frame } from './Frame'
import type { StepProps } from './types'

export function Match({ step, answered, onAnswer }: StepProps<'match'>) {
  const left = useMemo(() => shuffle(step.items), [step])
  const right = useMemo(() => shuffle(step.items), [step])
  const [a, setA] = useState<string>()
  const [b, setB] = useState<string>()
  const [done, setDone] = useState<string[]>([])
  const [miss, setMiss] = useState<string[]>([])
  const [slips, setSlips] = useState<string[]>([])
  const choose = (side: 'a' | 'b', id: string) => {
    const x = side === 'a' ? id : a
    const y = side === 'b' ? id : b
    setMiss([])
    if (!x || !y) { setA(x); setB(y); return }
    setA(undefined); setB(undefined)
    if (x !== y) { setMiss([x, y]); setSlips((s) => [...new Set([...s, x])]); return }
    const next = [...done, x]
    setDone(next)
    sfx.tap()
    if (next.length === step.items.length) {
      const missed = step.items.filter((i) => slips.includes(i.id))
      onAnswer({ ok: missed.length === 0, message: missed.length ? `Look again at: ${missed.map((i) => i.s).join(', ')}.` : undefined })
    }
  }
  const cls = (id: string, on?: string) => (done.includes(id) ? 'right' : miss.includes(id) ? 'wrong' : on === id ? 'on' : '')
  return (
    <Frame title="Match the pairs">
      <div className="match">
        <div>{left.map((i) => <button key={i.id} disabled={answered || done.includes(i.id)} aria-pressed={a === i.id} className={`english ${cls(i.id, a)}`} onClick={() => choose('a', i.id)}>{i.s}</button>)}</div>
        <div>{right.map((i) => <button key={i.id} disabled={answered || done.includes(i.id)} aria-pressed={b === i.id} className={`mean ${cls(i.id, b)}`} onClick={() => choose('b', i.id)}>{i.en}</button>)}</div>
      </div>
    </Frame>
  )
}
