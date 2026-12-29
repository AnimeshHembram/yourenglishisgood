import { useState } from 'react'
import { Play } from '../components/Sound'
import { checkDictation } from '../core/check'
import { Frame, useAutoplay } from './Frame'
import type { StepProps } from './types'

/** Hear a whole sentence and type it. Capitals and punctuation do not matter. */
export function Dictation({ step: { item }, answered, onAnswer }: StepProps<'dictation'>) {
  const [text, setText] = useState('')
  const [hint, setHint] = useState(false)
  useAutoplay(item.s)
  const check = () => {
    const r = checkDictation(text, item)
    const missed = r.missed.length ? ` You missed: ${[...new Set(r.missed)].slice(0, 5).join(', ')}.` : r.extra ? ' There are extra words in yours.' : ''
    onAnswer({ ok: r.ok, message: r.ok ? (r.slip ? `Watch the spelling: "${r.slip}".` : undefined) : `It is "${item.s}".${missed}` })
  }
  return (
    <form className="step-form" onSubmit={(e) => { e.preventDefault(); if (!answered && text.trim()) check() }}>
      <Frame title="Type the sentence you hear" actions={!answered && <button className="primary" disabled={!text.trim()}>Check</button>}>
        <div className="row"><Play text={item.s} big /><Play text={item.s} slow big /></div>
        <textarea className="answer long" rows={2} autoFocus value={text} readOnly={answered} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.form?.requestSubmit() } }} aria-label="The sentence" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" />
        {hint ? <p className="hint">{item.s.split(' ').length} words. {item.en}</p> : <button type="button" className="link" onClick={() => setHint(true)}>Give me a hint</button>}
      </Frame>
    </form>
  )
}
