import { useCallback, useEffect, useRef, useState } from 'react'
import { dayKey, finishLesson, LESSON_PASS, logSession, minutes, PASS, record } from '../engine/store'
import type { CourseCode, Exercise, Item, Lesson } from '../engine/types'
import { Bar, Icon } from './common'
import { StepView, type Result } from './Steps'

/** A lesson, or one round of a game. `game` is the id the dashboard counts it under. */
export interface Session { title: string; steps: Exercise[]; lesson?: Lesson; game?: string; clock?: number }
type Queued = { step: Exercise; again?: boolean }

const itemsOf = (s: Exercise): Item[] => (s.kind === 'match' ? s.items : 'item' in s && s.item ? [s.item] : [])
const IDLE = 60_000

/** Counts seconds while the page is visible and the learner is doing something. */
function useActiveTime(running: boolean) {
  const seconds = useRef(0)
  useEffect(() => {
    if (!running) return
    let last = Date.now()
    const touch = () => { last = Date.now() }
    const events = ['pointerdown', 'keydown', 'scroll'] as const
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }))
    const t = setInterval(() => { if (!document.hidden && Date.now() - last < IDLE) seconds.current++ }, 1000)
    return () => { clearInterval(t); events.forEach((e) => window.removeEventListener(e, touch)) }
  }, [running])
  return seconds
}

export function Player({ session, course, onClose, onAgain }: { session: Session; course: CourseCode; onClose: () => void; onAgain: () => void }) {
  const [queue, setQueue] = useState<Queued[]>(() => session.steps.map((step) => ({ step })))
  const [at, setAt] = useState(0)
  const [result, setResult] = useState<Result>()
  const [first, setFirst] = useState({ right: 0, total: 0 })
  const [missed, setMissed] = useState<Item[]>([])
  const [left, setLeft] = useState(session.clock ?? 0)
  const [leaving, setLeaving] = useState(false)
  const next = useRef<HTMLButtonElement>(null)
  const now = queue[at]
  const over = !now || (!!session.clock && left <= 0 && !result)
  const active = useActiveTime(!over)
  const started = useRef({ id: Date.now() + Math.random(), day: dayKey() })

  // The clock stops while an explanation is on screen, so reading it costs nothing.
  useEffect(() => {
    if (!session.clock || over || result) return
    const t = setInterval(() => setLeft((x) => x - 1), 1000)
    return () => clearInterval(t)
  }, [session.clock, over, result])
  useEffect(() => { if (result) next.current?.focus({ preventScroll: true }) }, [result])

  // Saved after every step, so a round left halfway still shows on the dashboard.
  const save = useCallback(() => {
    if (at === 0 && !first.total) return
    logSession({ ...started.current, course, kind: session.lesson ? 'lesson' : 'game', key: session.game ?? session.lesson?.id ?? session.title, title: session.title, ...first, seconds: active.current, done: over })
  }, [at, first, over, course, session, active])
  useEffect(() => { save() }, [save])

  const score = first.total ? first.right / first.total : 1
  const saved = useRef(false)
  useEffect(() => {
    if (!over || saved.current) return
    saved.current = true
    if (session.lesson) finishLesson(session.lesson, score)
  }, [over, score, session])

  const strict = session.lesson?.kind === 'check' || session.lesson?.kind === 'exam'
  const answer = (r: Result) => {
    if (result) return
    setResult(r)
    const s = now.step
    if (!('skill' in s) || now.again) return
    record(s.skill, r.ok || s.kind !== 'match' ? itemsOf(s) : [], r.ok)
    setFirst((f) => ({ right: f.right + Number(r.ok), total: f.total + 1 }))
    if (r.ok) return
    if (s.kind !== 'match') setMissed((m) => [...m.filter((x) => !itemsOf(s).includes(x)), ...itemsOf(s)])
    if (!session.clock && !strict) setQueue((q) => [...q, { step: s, again: true }])
  }
  const advance = () => { setResult(undefined); setAt((x) => x + 1); window.scrollTo(0, 0) }
  const leave = () => { save(); onClose() }

  if (over) {
    const need = strict ? PASS : LESSON_PASS
    const passed = !session.lesson || score >= need
    return (
      <main className="player finish">
        <div className="step">
          <h1>{!session.lesson ? 'Round finished' : passed ? (strict ? 'Passed' : 'Lesson complete') : 'Not there yet'}</h1>
          <p className="lead">{first.total > 0 && `${first.right} of ${first.total} right on the first try. `}{minutes(active.current)[0].toUpperCase() + minutes(active.current).slice(1)}.{!passed && ` You need ${need * 100}% to move on.`}</p>
          {missed.length > 0 && <section><h2>Worth another look</h2><ul className="plain">{missed.map((i) => <li key={i.id}><b className="english">{i.s}</b> <span className="quiet">{i.en}</span></li>)}</ul></section>}
          <div className="row">
            <button className={passed ? '' : 'primary'} onClick={onAgain}>{passed ? 'Go again' : 'Try again'}</button>
            <button className={passed ? 'primary' : ''} autoFocus onClick={onClose}>Done</button>
          </div>
        </div>
      </main>
    )
  }
  const item = itemsOf(now.step)[0]
  return (
    <main className="player">
      <header>
        <button className="round" aria-label="Leave" onClick={() => (at === 0 && !result ? leave() : setLeaving(true))}><Icon name="close" /></button>
        {session.clock ? <b className="clock">{Math.max(0, left)} s</b> : <Bar value={at / queue.length} label={session.title} />}
      </header>
      {leaving && <div className="leave" role="alertdialog" aria-label="Leave"><p>Leave now? Your answers are saved, but {session.lesson ? 'this lesson will start over.' : 'this round will end.'}</p><button onClick={() => setLeaving(false)} autoFocus>Stay</button><button className="primary" onClick={leave}>Leave</button></div>}
      {now.again && !result && <p className="again">One more try at this</p>}
      <StepView key={at} step={now.step} answered={!!result} onAnswer={answer} onDone={advance} />
      {result && (
        <footer className={result.ok ? 'good' : 'bad'} role="status">
          <div>
            <b>{result.ok ? 'Correct' : 'Not quite'}</b>
            {result.message && <p>{result.message}</p>}
            {item && now.step.kind !== 'match' && item.note && <p>{item.note}</p>}
          </div>
          <button ref={next} className="primary" onClick={advance}>Continue</button>
        </footer>
      )}
    </main>
  )
}
