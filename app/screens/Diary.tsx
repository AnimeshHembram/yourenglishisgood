import { useLayoutEffect, useRef, useState } from 'react'
import type { PageProps } from '../app-types'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'
import { PlusMark } from '../components/Plus'
import { TopBar } from '../components/TopBar'
import { PROMPTS } from '../content/prompts'
import { enter, useAccess } from '../core/access'
import { usesWord } from '../core/check'
import { sfx } from '../core/effects'
import { sample } from '../core/exercises'
import { material } from '../core/games'
import { countWords, courseState, dayBefore, dayKey, didSaveFail, DIARY_LENGTH, setDiary, useStore } from '../core/store'

const dateOf = (key: string) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d) }
const long = (key: string) => dateOf(key).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', ...(dateOf(key).getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) })

/** One page for each day. It is saved while the learner writes, and only on this device. */
export function Diary({ course, go }: PageProps) {
  const s = useStore()
  // Pages that were written stay readable and can be deleted, whatever the plan.
  const { open: writing } = useAccess('diary')
  // The page stays the same when the clock passes midnight, so nobody loses their place.
  const [day, setDay] = useState(() => dayKey())
  const [idea, setIdea] = useState(() => new Date().getDate() - 1)
  const [words] = useState(() => sample(material(course, courseState(s)).words, 3))
  const [shown, setShown] = useState(10)
  const [removing, setRemoving] = useState(false)
  const box = useRef<HTMLTextAreaElement>(null)
  const text = s.diary[day] ?? ''
  const n = countWords(text), today = dayKey()
  const move = (by: number) => { sfx.tap(); setDay(dayKey(dayBefore(dateOf(day), -by))) }
  const open = (key: string) => { setDay(key); window.scrollTo(0, 0); box.current?.focus({ preventScroll: true }) }
  // The page grows with the writing.
  useLayoutEffect(() => { const b = box.current; if (b) { b.style.height = 'auto'; b.style.height = `${b.scrollHeight}px` } }, [text, day, s.settings.textSize])
  const pages = Object.keys(s.diary).filter((k) => k !== day).sort().reverse()

  return (
    <div className="page dy">
      <TopBar title="Diary" />
      <section className="dy-page" aria-label={long(day)}>
        <header>
          <button className="round dy-back" aria-label="Day before" onClick={() => move(-1)}><Icon name="down" /></button>
          <h2 aria-live="polite">{day === today ? <>Today<small>{long(day)}</small></> : <>{long(day)}</>}</h2>
          <button className="round dy-next" aria-label="Day after" disabled={day >= today} onClick={() => move(1)}><Icon name="down" /></button>
        </header>
        <textarea ref={box} className="dy-text" value={text} maxLength={DIARY_LENGTH} readOnly={!writing} onClick={() => { if (!writing) enter(['diary'], () => {}) }} lang="en" placeholder="Dear diary," aria-label={`Diary for ${long(day)}`} onChange={(e) => setDiary(day, e.target.value)} />
        <footer>
          <PlusMark needs={['diary']} />
          <span role="status">{didSaveFail() ? 'Not saved: storage is full or blocked on this device.' : n ? `${n} ${n === 1 ? 'word' : 'words'}, saved` : 'Empty page'}</span>
          {n > 0 && <button className="link" onClick={() => setRemoving(true)}>Delete page</button>}
        </footer>
      </section>

      <section className="dy-help">
        <h2>Need an idea?</h2>
        <p className="english">{PROMPTS[idea % PROMPTS.length]}</p>
        <button onClick={() => { sfx.tap(); setIdea(idea + 1) }}>Another idea</button>
        {words.length > 0 && <>
          <h2>Try to use</h2>
          <ul>{words.map((w) => { const ok = !!text && usesWord(text, w.s); return <li key={w.id} className={ok ? 'done' : ''}><Icon name={ok ? 'check' : 'write'} /><b className="english">{w.s}</b><small className="english">{w.en}</small>{ok && <span className="sr">, used</span>}</li> })}</ul>
        </>}
        <p className="quiet">Your diary stays on this device. It is not locked, so anyone who uses this device can open it.</p>
      </section>

      {pages.length > 0 && <section className="dy-past">
        <h2>Other pages</h2>
        <ul>{pages.slice(0, shown).map((k) => <li key={k}><button onClick={() => open(k)}><b>{long(k)}</b><span className="english">{s.diary[k].trim().split('\n')[0]}</span></button></li>)}</ul>
        {pages.length > shown && <button onClick={() => setShown(shown + 20)}>Show more</button>}
      </section>}
      <button className="primary dy-done" onClick={() => go('home')}>Back to dashboard</button>
      {removing && <Sheet title="Delete this page?" onClose={() => setRemoving(false)}>
        <p>What you wrote for {day === today ? 'today' : long(day)} will be gone. This cannot be undone.</p>
        <button autoFocus onClick={() => setRemoving(false)}>Keep it</button>
        <button className="danger" onClick={() => { setDiary(day, ''); setRemoving(false) }}>Delete page</button>
      </Sheet>}
    </div>
  )
}
