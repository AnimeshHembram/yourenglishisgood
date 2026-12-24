import { useCallback, useEffect, useRef, useState } from 'react'
import { sfx } from '../engine/effects'
import { dayKey, finishLesson, get, LESSON_PASS, levelOf, logSession, minutes, PASS, record, streak } from '../engine/store'
import type { CourseCode, Exercise, Item, Lesson } from '../engine/types'
import { Bar, Icon } from './common'
import { Confetti, Count, Pip } from './Fun'
import { StepView, type Result } from './Steps'

/** A lesson, or one round of a game. `game` is the id the dashboard counts it under. */
export interface Session { title: string; steps: Exercise[]; lesson?: Lesson; game?: string; clock?: number }
type Queued = { step: Exercise; again?: boolean }

const itemsOf = (s: Exercise): Item[] => (s.kind === 'match' ? s.items : 'item' in s && s.item ? [s.item] : [])
const CHEERS = ['Correct!', 'Nice!', 'Great!', 'You got it!', 'Well done!']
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
  const before = useRef({ points: get().points, today: get().days[dayKey()] ?? 0 })
  const [combo, setCombo] = useState(0)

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
  const strict = session.lesson?.kind === 'check' || session.lesson?.kind === 'exam'
  const passedNow = !session.lesson || score >= (strict ? PASS : LESSON_PASS)
  const saved = useRef(false)
  useEffect(() => {
    if (!over || saved.current) return
    saved.current = true
    if (session.lesson) finishLesson(session.lesson, score)
    if (passedNow) sfx.finish()
  }, [over, score, session, passedNow])

  const answer = (r: Result) => {
    if (result) return
    setResult(r)
    if (r.ok) sfx.right(combo); else sfx.wrong()
    setCombo(r.ok ? combo + 1 : 0)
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
    const passed = passedNow
    const xp = get().points - before.current.points
    const level = levelOf(get().points).level
    const levelUp = level > levelOf(before.current.points).level
    const days = streak(get().days)
    const newDay = before.current.today === 0 && (get().days[dayKey()] ?? 0) > 0
    return (
      <main className="player finish">
        {passed && <Confetti />}
        <div className="step">
          <Pip mood={passed ? 'cheer' : 'oops'} size={130} />
          <h1>{levelUp ? `Level ${level}!` : !passed ? 'So close!' : !session.lesson ? 'Round finished!' : strict ? 'You passed!' : 'Lesson complete!'}</h1>
          {!passed && <p className="lead">You need {need * 100}% to move on. Your XP is still yours.</p>}
          <dl className="prizes">
            <div className="xp"><dt>XP earned</dt><dd><Icon name="bolt" solid /><Count to={xp} /></dd></div>
            {first.total > 0 && <div className="acc"><dt>Right first try</dt><dd><Icon name="star" solid /><Count to={Math.round(score * 100)} />%</dd></div>}
            <div className="time"><dt>Time</dt><dd><Icon name="speed" />{active.current < 60 ? `${active.current} s` : minutes(active.current)}</dd></div>
          </dl>
          {newDay && <p className="flame-line"><Icon name="flame" solid /> {days > 1 ? `${days} days in a row!` : 'You started a streak. Come back tomorrow to keep it.'}</p>}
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
        {combo > 2 && <span key={combo} className="combo"><Icon name="flame" solid />{combo} in a row</span>}
      </header>
      {leaving && <div className="leave" role="alertdialog" aria-label="Leave"><p>Leave now? Your answers are saved, but {session.lesson ? 'this lesson will start over.' : 'this round will end.'}</p><button onClick={() => setLeaving(false)} autoFocus>Stay</button><button className="primary" onClick={leave}>Leave</button></div>}
      {now.again && !result && <p className="again">One more try at this</p>}
      <StepView key={at} step={now.step} answered={!!result} onAnswer={answer} onDone={advance} />
      {result && (
        <footer className={result.ok ? 'good' : 'bad'} role="status">
          <Pip mood={result.ok ? (combo > 2 ? 'cheer' : 'happy') : 'oops'} size={62} />
          <div>
            <b>{result.ok ? CHEERS[(at + combo) % CHEERS.length] : 'Not quite'}</b>{result.ok && 'skill' in now.step && !now.again && <span className="plus">+10 XP</span>}
            {result.message && <p>{result.message}</p>}
            {item && now.step.kind !== 'match' && item.note && <p>{item.note}</p>}
          </div>
          <button ref={next} className="primary" onClick={advance}>Continue</button>
        </footer>
      )}
    </main>
  )
}
