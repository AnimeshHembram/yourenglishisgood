import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent as Press } from 'react'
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

const wide = () => matchMedia('(min-width: 900px)').matches
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const FOLD = 420
/**
 * Closing the open book by hand. Its left page follows the pointer round the spine; let go past a third of the way and it falls shut.
 * A double click there does the same. On a phone there is one page, so a pull from the left side closes it at once.
 */
function useFold(shut: (byFold: boolean) => void) {
  const book = useRef<HTMLDivElement>(null)
  const off = useRef<() => void>(undefined), timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => { off.current?.(); clearTimeout(timer.current) }, [])
  const turn = (deg: number) => book.current?.style.setProperty('--turn', `${deg}deg`)
  /** Falls to one side, then calls back. */
  const fall = (deg: number, then: () => void) => {
    const b = book.current
    if (!b) return
    b.dataset.fold ??= 'held'
    void b.offsetWidth // the browser has to see where it starts from
    b.dataset.fold = 'falls'
    turn(deg)
    clearTimeout(timer.current)
    timer.current = setTimeout(then, still() ? 0 : FOLD)
  }
  const close = () => { off.current?.(); sfx.tap(); if (wide()) fall(180, () => shut(true)); else shut(false) }
  /** The left side of the book, apart from its buttons and the writing. On a phone the margin of the page counts too. */
  const onLeft = (e: MouseEvent) => {
    const at = e.target as HTMLElement, r = book.current!.getBoundingClientRect()
    if (at.closest('button, a')) return false
    if (at.closest('textarea')) return !wide() && e.clientX < r.left + 50
    return e.clientX < r.left + r.width * (wide() ? 0.5 : 0.4)
  }
  // Both presses must land on the page. "Another idea" can move away from under the pointer after the first one.
  const presses = useRef([false, false])
  const twice = () => { if (presses.current.every(Boolean)) close() }
  const grab = (e: Press) => {
    presses.current = [presses.current[1], onLeft(e) && !(e.target as HTMLElement).closest('textarea')]
    if (e.button || !e.isPrimary || !onLeft(e)) return
    const r = book.current!.getBoundingClientRect(), spine = r.left + r.width / 2, x = e.clientX, y = e.clientY, id = e.pointerId
    const reach = Math.max(80, spine - x)
    let deg = 0, held = false
    const move = (m: PointerEvent) => {
      if (m.pointerId !== id) return
      const dx = m.clientX - x
      if (!held) {
        if (Math.abs(m.clientY - y) > 12 && Math.abs(m.clientY - y) > Math.abs(dx)) return off.current?.()
        if (dx < 10) return
        if (!wide()) { if (dx > 70) close(); return }
        held = true
        clearTimeout(timer.current)
        book.current!.dataset.fold = 'held'
      }
      // The grabbed spot stays under the pointer.
      deg = (Math.acos(Math.max(-1, Math.min(1, (spine - m.clientX) / reach))) * 180) / Math.PI
      turn(deg)
    }
    const end = (m: PointerEvent) => {
      if (m.pointerId !== id) return
      off.current?.()
      if (!held) return
      if (deg > 60 && m.type === 'pointerup') close()
      else fall(0, () => { delete book.current?.dataset.fold })
    }
    off.current?.()
    off.current = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); off.current = undefined }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }
  return { book, close, grab, twice }
}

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
  /** The book was folded shut on the page already, so the cover does not swing a second time. */
  const [folded, setFolded] = useState(false)
  const shut = (byFold: boolean) => { setLeaf(undefined); setFolded(byFold); setBook('shut'); window.scrollTo(0, 0) }
  const { book: whole, close, grab, twice } = useFold(shut)
  const reopen = () => { sfx.tap(); setBook(still() ? 'open' : 'opening') }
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
      {book !== 'open' ? <div key="closed" className="dy-closed">
        <button className={`bare dy-shut ${book === 'opening' ? 'opening' : folded ? 'folded' : ''}`} autoFocus title="Open diary" onClick={reopen}>
          <span className="sr">Open: </span>
          <i className="dy-block" /><span className="dy-cover" onAnimationEnd={() => { if (book === 'opening') setBook('open') }}><b>Diary</b>{s.name.trim() && <span>{s.name}</span>}<small>{new Date().getFullYear()}</small></span><i className="dy-ribbon" />
        </button>
        <p className="quiet">{book === 'opening' ? '\u00a0' : 'Your diary is closed. Press it to open it again.'}</p>
      </div> : <div key="open" className="dy-book" ref={whole} onPointerDown={grab} onDoubleClick={twice}>
        <i className="dy-lid inside" aria-hidden="true" />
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
            <p className="quiet">Your diary stays on this device. It is not locked, so anyone who uses this device can open it.<span className="dy-tip"> To close it, pull this page over or double-click it.</span></p>
          </section>
          {leaf && <i key={leaf.n} className={`dy-leaf ${leaf.way}`} aria-hidden="true" onAnimationEnd={() => setLeaf(undefined)} />}
        </div>
        <i className="dy-ribbon" aria-hidden="true" />
        <span className="dy-lid dy-cover" aria-hidden="true"><b>Diary</b>{s.name.trim() && <span>{s.name}</span>}<small>{new Date().getFullYear()}</small></span>
      </div>}

      {book === 'open' && pages.length > 0 && <section className="dy-past">
        <h2>Other pages</h2>
        <ul>{pages.slice(0, shown).map((k) => <li key={k}><button onClick={() => open(k)}><b>{long(k)}</b><span className="english">{s.diary[k].trim().split('\n')[0]}</span></button></li>)}</ul>
        {pages.length > shown && <button onClick={() => setShown(shown + 20)}>Show more</button>}
      </section>}
      <div className="dy-done">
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
