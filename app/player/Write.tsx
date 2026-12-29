import { useState } from 'react'
import { Hindi } from '../components/Hindi'
import { Icon } from '../components/Icon'
import { Ruled, sizeFor } from '../components/Paper'
import { Play } from '../components/Sound'
import { sentencePoints } from '../core/check'
import { keepSentence } from '../core/store'
import { Frame } from './Frame'
import type { StepProps } from './types'

/** The learner's own sentence. The app checks four plain points and says so; it does not mark the grammar. */
export function Write({ step: { item, least, example }, answered, onAnswer, onDone }: StepProps<'write'>) {
  const [text, setText] = useState('')
  const [tried, setTried] = useState(false)
  const points = sentencePoints(text, item, least)
  const ready = points.every((p) => p.ok)
  const check = () => {
    if (!ready) { setTried(true); return }
    keepSentence(item.s, text.trim().replace(/\s+/g, ' '))
    onAnswer({ ok: true, message: `Kept in your notebook.${example ? ` Another way to use it: "${example}"` : ''}` })
  }
  return (
    <form className="step-form" onSubmit={(e) => { e.preventDefault(); if (!answered && text.trim()) check() }}>
      <Frame title="Write your own sentence with" actions={!answered && <><button type="button" onClick={onDone}>Skip</button><button className="primary" disabled={!text.trim()}>Check</button></>}>
        <Ruled size={sizeFor(item.s)}>{item.s}</Ruled>
        <p className="prompt">{item.en}</p>
        <Hindi>{item.hi}</Hindi>
        <textarea className="answer long" rows={2} maxLength={300} value={text} readOnly={answered} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.form?.requestSubmit() } }} aria-label={`Your sentence with ${item.s}`} enterKeyHint="done" />
        <ul className={`points ${tried ? 'tried' : ''}`}>{points.map((p) => <li key={p.label} className={p.ok ? 'ok' : ''}><Icon name={p.ok ? 'check' : 'write'} /><span>{p.label}</span><span className="sr">{p.ok ? ', done' : ', not yet'}</span></li>)}</ul>
        <p className="hint">The app checks these points, not your grammar.</p>
        {text.trim() && ready && <Play text={text} />}
      </Frame>
    </form>
  )
}
