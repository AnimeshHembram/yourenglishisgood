import { useCallback, useEffect, useRef, useState } from 'react'
import { Confetti, Count } from '../components/Celebrate'
import { Hindi } from '../components/Hindi'
import { Icon } from '../components/Icon'
import { Bar } from '../components/Paper'
import { Pip } from '../components/Pip'
import { Sheet } from '../components/Sheet'
import { useBrowserBack } from '../core/back'
import { sfx } from '../core/effects'
import { dayKey, finishLesson, get, LESSON_PASS, levelOf, logSession, minutes, PASS, record, streak } from '../core/store'
import type { CourseCode, Exercise, Item, Lesson } from '../core/types'
import { StepView } from './StepView'
import type { Result } from './types'
import { useActiveTime } from './useActiveTime'

/** A lesson, or one round of a game. `game` is the id the dashboard counts it under. */
export interface Session { title: string; steps: Exercise[]; lesson?: Lesson; game?: string; clock?: number; /** Named stretches of the steps. `until` is the first step after it. */ parts?: { id: string; name: string; until: number }[] }
type Queued = { step: Exercise; again?: boolean }

const itemsOf = (s: Exercise): Item[] => (s.kind === 'match' ? s.items : 'item' in s && s.item ? [s.item] : [])
const CHEERS = ['Correct!', 'Nice!', 'Great!', 'You got it!', 'Well done!']
export function Player({ session, course, onAgain }: { session: Session; course: CourseCode; onAgain: () => void }) {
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
  const saveRound = useCallback(() => {
    if (at === 0 && !first.total) return
    logSession({ ...started.current, course, kind: session.lesson || session.parts ? 'lesson' : 'game', key: session.game ?? session.lesson?.id ?? session.title, title: session.title, ...first, seconds: active.current, done: over, ...(session.parts && { parts: session.parts.filter((p) => at >= p.until).map((p) => p.id) }) })
  }, [at, first, over, course, session, active])
  useEffect(() => { saveRound() }, [saveRound])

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
    if (!session.clock && !strict && s.kind !== 'passage') setQueue((q) => [...q, { step: s, again: true }])
  }
  const advance = () => { setResult(undefined); setAt((x) => x + 1); window.scrollTo(0, 0) }
  const risk = !over && (at > 0 || !!result)
  const onClose = useBrowserBack(risk, () => setLeaving(true))
  const leave = () => { saveRound(); onClose() }
  // Back leaves at once when nothing would be lost, and asks otherwise.
  const back = () => (risk ? setLeaving(true) : leave())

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
          <div className="work">
          <Pip mood={passed ? 'cheer' : 'oops'} size={130} />
          <h1>{levelUp ? `Level ${level}!` : !passed ? 'So close!' : session.parts ? 'Dictation finished!' : !session.lesson ? 'Round finished!' : strict ? 'You passed!' : 'Lesson complete!'}</h1>
          {!passed && <p className="lead">You need {need * 100}% to move on. Your XP is still yours.</p>}
          <dl className="prizes">
            <div className="xp"><dt>XP earned</dt><dd><Icon name="bolt" solid /><Count to={xp} /></dd></div>
            {first.total > 0 && <div className="acc"><dt>First try</dt><dd><Icon name="star" solid /><Count to={Math.round(score * 100)} />%</dd></div>}
            <div className="time"><dt>Time</dt><dd><Icon name="speed" />{active.current < 60 ? `${active.current} s` : minutes(active.current)}</dd></div>
          </dl>
          {newDay && <p className="flame-line"><Icon name="flame" solid /> {days > 1 ? `${days} days in a row!` : 'You started a streak. Come back tomorrow to keep it.'}</p>}
          {missed.length > 0 && <section><h2>Worth another look</h2><ul className="plain">{missed.map((i) => <li key={i.id}><b className="english">{i.s}</b> <span className="quiet">{i.en}</span></li>)}</ul></section>}
          </div>
          <div className="actions">
            <button className={passed ? '' : 'primary'} onClick={onAgain}>{passed ? 'Go again' : 'Try again'}</button>
            <button className={passed ? 'primary' : ''} autoFocus onClick={onClose}>Done</button>
          </div>
        </div>
      </main>
    )
  }
  const item = itemsOf(now.step)[0]
  const part = session.parts?.findIndex((p) => at < p.until) ?? -1
  return (
    <main className="player">
      <header>
        <button className="round" aria-label="Leave" onClick={back}><Icon name="close" /></button>
        {session.clock ? <b className="clock">{Math.max(0, left)} s</b> : <Bar value={at / queue.length} label={session.title} />}
        {combo > 2 && <span key={combo} className="combo"><Icon name="flame" solid />{combo} in a row</span>}
      </header>
      {leaving && <Sheet title="Leave now?" onClose={() => setLeaving(false)}>
        <p>Your answers are saved, but {session.lesson ? 'this lesson will start over.' : 'this round will end.'}</p>
        <button className="primary" autoFocus onClick={() => setLeaving(false)}>Keep going</button>
        <button onClick={leave}>Leave</button>
      </Sheet>}
      {part >= 0 && <p className="part-name">{session.parts!.length > 1 && `${part + 1} of ${session.parts!.length}: `}{session.parts![part].name}</p>}
      {now.again && !result && <p className="again">One more try at this</p>}
      <StepView key={at} step={now.step} answered={!!result} onAnswer={answer} onDone={advance} />
      {result && (
        <footer className={result.ok ? 'good' : 'bad'} role="status">
          <Pip mood={result.ok ? (combo > 2 ? 'cheer' : 'happy') : 'oops'} size={62} />
          <div>
            <b>{result.ok ? CHEERS[(at + combo) % CHEERS.length] : 'Not quite'}</b>{result.ok && 'skill' in now.step && !now.again && <span className="plus">+10 XP</span>}
            {result.message && <p>{result.message}</p>}
            {!result.ok && item && now.step.kind !== 'match' && <Hindi>{item.hi}</Hindi>}
            {item && now.step.kind !== 'match' && item.note && <p>{item.note}</p>}
          </div>
          <button ref={next} className="primary" onClick={advance}>Continue</button>
        </footer>
      )}
    </main>
  )
}
