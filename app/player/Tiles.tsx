import { useState } from 'react'
import { checkOrder } from '../core/check'
import { sfx } from '../core/effects'
import { Frame } from './Frame'
import type { StepProps } from './types'

export function Tiles({ step, answered, onAnswer }: StepProps<'build' | 'scramble'>) {
  const [picked, setPicked] = useState<number[]>([])
  const word = step.kind === 'scramble'
  const check = () => {
    const parts = picked.map((i) => step.tiles[i])
    const ok = word ? parts.join('') === step.item.s : checkOrder(parts, step.item)
    onAnswer({ ok, message: ok ? undefined : word ? `The word is "${step.item.s}".` : `The usual order is: "${step.item.s}"` })
  }
  return (
    <Frame title={word ? 'Put the word together' : 'Build the sentence'} actions={!answered && <button className="primary" disabled={picked.length !== step.tiles.length} onClick={check}>Check</button>}>
      <p className="prompt">{step.item.en}</p>
      <div className={`tray ${word ? 'joined' : ''}`} role="group" aria-label="Your answer">
        {picked.map((i, k) => <button key={i} className="english" disabled={answered} onClick={() => setPicked(picked.filter((_, x) => x !== k))}>{step.tiles[i]}</button>)}
      </div>
      <div className="tiles">
        {step.tiles.map((t, i) => <button key={i} disabled={answered || picked.includes(i)} className={`english ${picked.includes(i) ? 'used' : ''}`} onClick={() => { sfx.tap(); setPicked([...picked, i]) }}>{t}</button>)}
      </div>
    </Frame>
  )
}
