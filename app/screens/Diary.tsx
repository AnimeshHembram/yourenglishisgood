import { useLayoutEffect, useRef, useState } from 'react'
import type { PageProps } from '../app-types'
import { Icon } from '../components/Icon'
import { Sheet } from '../components/Sheet'
import { PlusMark } from '../components/Plus'
import { TopBar } from '../components/TopBar'
import { PROMPTS } from '../content/prompts'
import { enter, useAccess } from '../core/access'
import { usesWord } from '../core/check'
import { touch } from '../core/device'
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
  /** The leaf that is turning over right now. */
  const [leaf, setLeaf] = useState<{ way: 'on' | 'back'; n: number }>()
  const [removing, setRemoving] = useState(false)
  /** Open, closed, or the cover swinging open. Closing is the closed book arriving. */
  const [book, setBook] = useState<'open' | 'shut' | 'opening'>('open')
  const box = useRef<HTMLTextAreaElement>(null)
  const close = () => { sfx.tap(); setLeaf(undefined); setBook('shut'); window.scrollTo(0, 0) }
  const reopen = () => { sfx.tap(); setBook(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'open' : 'opening') }
  // Back to the line, but not on a phone, where it would bring up the keyboard.
  const was = useRef(book)
  useLayoutEffect(() => { if (was.current !== 'open' && book === 'open' && !touch) box.current?.focus({ preventScroll: true }); was.current = book }, [book])
  const text = s.diary[day] ?? ''
  const n = countWords(text), today = dayKey(), at = dateOf(day)
  const turnTo = (key: string) => { if (key !== day) { setLeaf({ way: key > day ? 'on' : 'back', n: Date.now() }); setDay(key) } }
  const move = (by: number) => { sfx.tap(); turnTo(dayKey(dayBefore(dateOf(day), -by))) }
  const open = (key: string) => { turnTo(key); window.scrollTo(0, 0); box.current?.focus({ preventScroll: true }) }
  // The page grows with the writing.
  useLayoutEffect(() => { const b = box.current; if (b) { b.style.height = 'auto'; b.style.height = `${b.scrollHeight}px` } }, [text, day, book, s.settings.textSize])
  const pages = Object.keys(s.diary).filter((k) => k !== day).sort().reverse()

  return (
    <div className="page dy">
      <TopBar title="Diary" />
      {book !== 'open' ? <div className="dy-closed">
        <button className={`bare dy-shut ${book === 'opening' ? 'opening' : ''}`} autoFocus title="Open diary" onClick={reopen}>
          <span className="sr">Open: </span>
          <i className="dy-block" /><span className="dy-cover" onAnimationEnd={() => { if (book === 'opening') setBook('open') }}><b>Diary</b>{s.name.trim() && <span>{s.name}</span>}<small>{new Date().getFullYear()}</small></span><i className="dy-ribbon" />
        </button>
        <p className="quiet">{book === 'opening' ? '\u00a0' : 'Your diary is closed. Press it to open it again.'}</p>
      </div> : <div className="dy-book">
        <div className="dy-spread">
          <section className="dy-page" aria-label={long(day)}>
            <header>
              <h2 aria-live="polite"><b>{at.getDate()}</b><span>{at.toLocaleDateString('en-GB', { weekday: 'long' })}{day === today && <em>Today</em>}<small>{at.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</small></span></h2>
              <button className="round dy-back" aria-label="Day before" onClick={() => move(-1)}><Icon name="down" /></button>
              <button className="round dy-next" aria-label="Day after" disabled={day >= today} onClick={() => move(1)}><Icon name="down" /></button>
              <button className="round dy-x" aria-label="Close diary" title="Close diary" onClick={close}><Icon name="close" /></button>
            </header>
            <textarea ref={box} className="dy-text" value={text} maxLength={DIARY_LENGTH} readOnly={!writing} onClick={() => { if (!writing) enter(['diary'], () => {}) }} lang="en" placeholder="Dear diary," aria-label={`Diary for ${long(day)}`} onChange={(e) => setDiary(day, e.target.value)} />
            <footer>
              <PlusMark needs={['diary']} />
              <span role="status">{didSaveFail() ? 'Not saved: storage is full or blocked on this device.' : n ? `${n} ${n === 1 ? 'word' : 'words'}, saved` : 'Empty page'}</span>
              {n > 0 && <button className="link" onClick={() => setRemoving(true)}>Delete page</button>}
            </footer>
          </section>

          <section className="dy-help">
            <div className="dy-note">
              <h2>Need an idea?</h2>
              <p className="english">{PROMPTS[idea % PROMPTS.length]}</p>
              <button className="link" onClick={() => { sfx.tap(); setIdea(idea + 1) }}>Another idea</button>
            </div>
            {words.length > 0 && <>
              <h2>Try to use</h2>
              <ul>{words.map((w) => { const ok = !!text && usesWord(text, w.s); return <li key={w.id} className={ok ? 'done' : ''}><Icon name={ok ? 'check' : 'write'} /><b className="english">{w.s}</b><small className="english">{w.en}</small>{ok && <span className="sr">, used</span>}</li> })}</ul>
            </>}
            <p className="quiet">Your diary stays on this device. It is not locked, so anyone who uses this device can open it.</p>
          </section>
          {leaf && <i key={leaf.n} className={`dy-leaf ${leaf.way}`} aria-hidden="true" onAnimationEnd={() => setLeaf(undefined)} />}
        </div>
        <i className="dy-ribbon" aria-hidden="true" />
      </div>}

      {book === 'open' && pages.length > 0 && <section className="dy-past">
        <h2>Other pages</h2>
        <ul>{pages.slice(0, shown).map((k) => <li key={k}><button onClick={() => open(k)}><b>{long(k)}</b><span className="english">{s.diary[k].trim().split('\n')[0]}</span></button></li>)}</ul>
        {pages.length > shown && <button onClick={() => setShown(shown + 20)}>Show more</button>}
      </section>}
      <div className="dy-done">
        {book === 'open' && <button onClick={close}>Close diary</button>}
        <button className="primary" onClick={() => go('home')}>Back to dashboard</button>
      </div>
      {removing && <Sheet title="Delete this page?" onClose={() => setRemoving(false)}>
        <p>What you wrote for {day === today ? 'today' : long(day)} will be gone. This cannot be undone.</p>
        <button autoFocus onClick={() => setRemoving(false)}>Keep it</button>
        <button className="danger" onClick={() => { setDiary(day, ''); setRemoving(false) }}>Delete page</button>
      </Sheet>}
    </div>
  )
}
