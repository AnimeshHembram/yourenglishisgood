import { useMemo, useState } from 'react'
import { Icon } from '../components/Icon'
import { Play } from '../components/Sound'
import { checkPassage, dictationParts } from '../core/check'
import { canPlay, play } from '../core/voice'
import { Frame, useAutoplay } from './Frame'
import type { StepProps } from './types'

/** Hear a paragraph, then write it down piece by piece. Without a voice, it is read once and written from memory. */
export function Passage({ step, answered, onAnswer }: StepProps<'passage'>) {
  const [text, setText] = useState('')
  const [part, setPart] = useState(0)
  const [read, setRead] = useState(false)
  const sound = canPlay()
  const parts = useMemo(() => dictationParts(step.text), [step.text])
  const result = useMemo(() => (answered ? checkPassage(text, step.text) : undefined), [answered, text, step.text])
  useAutoplay(sound ? step.text : undefined)
  const words = step.text.split(' ').length
  const move = (to: number) => { setPart(to); play(parts[to]) }
  const check = () => {
    const r = checkPassage(text, step.text)
    onAnswer({ ok: r.score >= 0.8, message: `You wrote ${r.right} of ${r.words.length} words correctly${r.extra ? `, with ${r.extra} extra` : ''}. The full paragraph is above.` })
  }
  if (!sound && !read && !answered) return (
    <Frame title="Read this carefully" actions={<button className="primary" autoFocus onClick={() => setRead(true)}>Hide it and write</button>}>
      <p className="hint">There is no English voice here, so read the paragraph and then write it from memory.</p>
      <p className="passage-text">{step.text}</p>
    </Frame>
  )
  return (
    <form className="step-form" onSubmit={(e) => { e.preventDefault(); if (!answered && text.trim()) check() }}>
      <Frame title={`Write what you hear: ${step.title}`} actions={!answered && <button className="primary" disabled={!text.trim()}>Check</button>}>
        {sound && !answered && <div className="tape">
          <button type="button" onClick={() => play(step.text)}><Icon name="sound" /> Hear it all</button>
          {parts.length > 1 && <div role="group" aria-label="One piece at a time">
            <button type="button" className="round" aria-label="Piece before" disabled={!part} onClick={() => move(part - 1)}><span className="slow">‹</span></button>
            <button type="button" className="again-piece" onClick={() => play(parts[part])}>Piece {part + 1} of {parts.length}</button>
            <button type="button" className="round" aria-label="Next piece" disabled={part === parts.length - 1} onClick={() => move(part + 1)}><span className="slow">›</span></button>
            <Play text={parts[part]} slow />
          </div>}
          {parts.length === 1 && <Play text={step.text} slow />}
        </div>}
        {!answered && <p className="hint">{words} words. {parts.length > 1 ? 'Hear it all first, then write it one piece at a time.' : 'Listen as often as you like.'}</p>}
        {result && <>
          <p className="passage-text">{result.words.map((w, i) => <span key={i} className={w.mark}>{w.text}{w.mark !== 'right' && <span className="sr"> ({w.mark === 'missed' ? 'missed' : 'spelling'})</span>} </span>)}</p>
          <p className="hint passage-key"><span className="right">Right</span> <span className="slip">Spelling</span> <span className="missed">Missed</span></p>
        </>}
        <textarea className="answer long passage-box" rows={Math.min(8, 2 + Math.ceil(words / 12))} maxLength={2000} value={text} readOnly={answered} onChange={(e) => setText(e.target.value)} aria-label="The paragraph" autoComplete="off" autoCapitalize="sentences" autoCorrect="off" spellCheck={false} />
      </Frame>
    </form>
  )
}
