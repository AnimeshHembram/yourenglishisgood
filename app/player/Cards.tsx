import { useState } from 'react'
import { Hindi } from '../components/Hindi'
import { Ruled, sizeFor } from '../components/Paper'
import { Play } from '../components/Sound'
import { sfx } from '../core/effects'
import { record } from '../core/store'
import type { Item } from '../core/types'
import { play } from '../core/voice'
import { Frame, useAutoplay } from './Frame'
import type { StepProps } from './types'

/** What a voice should say for an item. A letter is heard through its example word. */
const spoken = (i: Item) => (i.kind === 'letter' ? i.en.slice(i.en.indexOf(' ') + 1) : i.s)
function Extra({ item }: { item: Item }) {
  if (!item.say && !item.note) return null
  return <div className="item-notes">{item.say && <p>Say it: <b>{item.say}</b></p>}{item.note && <p>{item.note}</p>}</div>
}

export function Intro({ step: { item }, onDone }: StepProps<'intro'>) {
  useAutoplay(spoken(item))
  return (
    <Frame title={item.kind === 'letter' ? 'New letter' : item.kind === 'word' ? 'New word' : 'New sentence'} actions={<button className="primary" autoFocus onClick={onDone}>Continue</button>}>
      <Ruled size={sizeFor(item.s)}>{item.s}</Ruled>
      <p className={item.kind === 'letter' ? 'prompt picture' : 'prompt'}>{item.en}</p>
      <Hindi>{item.hi}</Hindi>
      <div className="row"><Play text={spoken(item)} big /><Play text={spoken(item)} slow big /></div>
      <Extra item={item} />
    </Frame>
  )
}
export function NoteStep({ step: { note }, onDone }: StepProps<'note'>) {
  return (
    <Frame actions={<button className="primary" autoFocus onClick={onDone}>Continue</button>}>
      <article className="note"><h2>{note.title}</h2>{note.body.split('\n').map((l) => <p key={l}>{l}</p>)}<Hindi>{note.hi}</Hindi></article>
    </Frame>
  )
}

export function Flash({ step: { item }, onDone }: StepProps<'flash'>) {
  const [open, setOpen] = useState(false)
  const rate = (ok: boolean) => { if (ok) sfx.right(0); else sfx.tap(); record('vocabulary', [item], ok); onDone() }
  const ask = item.kind === 'letter' ? (item.unitId === 'teams' ? 'Which word do you know with these letters?' : 'Which word starts with this letter?') : item.kind === 'word' ? 'Do you remember what this means?' : 'When would you say this?'
  return (
    <Frame title={ask} actions={open
      ? <><button onClick={() => rate(false)}>Forgot</button><button className="primary" autoFocus onClick={() => rate(true)}>Remembered</button></>
      : <button className="primary" autoFocus onClick={() => { setOpen(true); play(spoken(item)) }}>Show answer</button>}>
      <Ruled size={sizeFor(item.s)}>{item.s}</Ruled>
      {open && <><p className="prompt">{item.en}</p><Hindi>{item.hi}</Hindi><Play text={spoken(item)} big /><Extra item={item} /></>}
    </Frame>
  )
}
