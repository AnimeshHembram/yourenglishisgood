import { useEffect, useState } from 'react'
import { Ruled, sizeFor } from '../components/Paper'
import { Play } from '../components/Sound'
import { Frame, useAutoplay } from './Frame'
import type { StepProps } from './types'

export function Choice({ step, answered, onAnswer }: StepProps<'choice'>) {
  const [picked, setPicked] = useState<number>()
  useAutoplay(step.listen)
  const pick = (i: number) => {
    if (answered || picked !== undefined) return
    setPicked(i)
    const ok = i === step.answer
    onAnswer({ ok, message: ok ? undefined : step.why })
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const n = Number(e.key); if (n >= 1 && n <= step.options.length) pick(n - 1) }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const emoji = step.options.every((o) => o.name)
  return (
    <Frame>
      {step.passage && <div className="passage">{step.passage.map((l) => <p key={l}>{l}</p>)}<Play text={step.passage.join(' ')} /></div>}
      {step.talk && step.talk.length > 0 && <ol className="talk">{step.talk.map((l, i) => <li key={i} className={l.me ? 'me' : ''}><span className="sr">{l.me ? 'You: ' : 'Them: '}</span>{l.text}</li>)}</ol>}
      <h2>{step.ask}</h2>
      {step.listen && <div className="row"><Play text={step.listen} big /><Play text={step.listen} slow big /></div>}
      {step.prompt && (step.english ? <Ruled size={sizeFor(step.prompt)}>{step.prompt}</Ruled> : <p className={step.item?.kind === 'letter' ? 'prompt picture' : 'prompt'}>{step.prompt}</p>)}
      <div className={`options ${emoji || step.options.every((o) => o.label.length < 13) ? 'tight' : ''} ${emoji ? 'emoji' : ''}`}>
        {step.options.map((o, i) => (
          <button key={i} disabled={answered} onClick={() => pick(i)} aria-label={o.name}
            className={`${o.english ? 'english' : ''} ${answered || picked !== undefined ? (i === step.answer ? 'right' : i === picked ? 'wrong' : 'dim') : ''}`}>{!emoji && <kbd aria-hidden="true">{i + 1}</kbd>}<span>{o.label}</span></button>
        ))}
      </div>
    </Frame>
  )
}
