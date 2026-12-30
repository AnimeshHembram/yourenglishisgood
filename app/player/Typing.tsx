import { useState } from 'react'
import { Hindi } from '../components/Hindi'
import { Play } from '../components/Sound'
import { checkTyped } from '../core/check'
import { canPlay } from '../core/voice'
import { Frame, useAutoplay } from './Frame'
import type { StepProps } from './types'

export function Typing({ step, answered, onAnswer }: StepProps<'type'>) {
  const [text, setText] = useState('')
  const listen = step.listen && canPlay()
  useAutoplay(listen ? step.item.s : undefined)
  const check = () => {
    const v = checkTyped(text, step.item)
    onAnswer({ ok: v === 'correct', message: v === 'close' ? `Very close, one letter is off. It is "${step.item.s}".` : v === 'wrong' ? `It is "${step.item.s}".` : undefined })
  }
  return (
    <form className="step-form" onSubmit={(e) => { e.preventDefault(); if (!answered && text.trim()) check() }}>
    <Frame title={listen ? 'Type what you hear' : 'Type the word'} actions={!answered && <button className="primary" disabled={!text.trim()}>Check</button>}>
      {listen && <div className="row"><Play text={step.item.s} big /><Play text={step.item.s} slow big /></div>}
      <p className="prompt">{step.item.en}</p>
      <Hindi>{step.item.hi}</Hindi>
      {!listen && <p className="hint">Starts with "{step.item.s[0]}", {step.item.s.replace(/ /g, '').length} letters{step.item.s.includes(' ') ? ` in ${step.item.s.split(' ').length} words` : ''}</p>}
      <input className="answer" autoFocus value={text} readOnly={answered} onChange={(e) => setText(e.target.value)} aria-label="Your answer" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" />
    </Frame>
    </form>
  )
}
