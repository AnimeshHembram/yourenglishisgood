import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { COURSES, LEVELS } from '../content'
import { canPlay } from '../engine/audio'
import { sfx } from '../engine/effects'
import { lessonSteps } from '../engine/exercises'
import { claim, courseState, dayBefore, dayKey, dayTotals, gameTotals, lessonDone, levelOf, minutes, nextLesson, quests, streak, unitDone, unitOpen, useStore, type CourseState } from '../engine/store'
import type { Course, Lesson, LessonKind, Unit } from '../engine/types'
import { Bar, Books, Icon, SoundNotice, Tick, type IconName } from './common'
import { Pip } from './Fun'
import type { PageProps, Start } from './pages'
import type { Session } from './Player'

const lessonSession = (course: Course, unit: Unit, lesson: Lesson) => (): Session =>
  ({ title: lesson.kind === 'exam' ? unit.title : `${unit.title}: ${lesson.title}`, lesson, steps: lessonSteps(course, lesson, canPlay()) })
const times = (n: number) => `${n} ${n === 1 ? 'round' : 'rounds'}`

function Chips() {
  const s = useStore()
  return (
    <ul className="chips">
      <li className={`flame ${s.days[dayKey()] ? '' : 'cold'}`}><Icon name="flame" solid /><b>{streak(s.days)}</b><span className="sr">day streak</span></li>
      <li className="xp"><Icon name="bolt" solid /><b>{s.points}</b> XP</li>
      <li className="lvl"><Icon name="star" solid />Level <b>{levelOf(s.points).level}</b></li>
    </ul>
  )
}

export function Dashboard({ course, start, go }: PageProps) {
  const s = useStore()
  const l = courseState(s)
  const lv = levelOf(s.points)
  const next = nextLesson(l, course.units)
  const passed = course.units.filter((u) => unitDone(l, u)).length
  const today = s.days[dayKey()] ?? 0
  return (
    <div className="page dash">
      <div className="topline"><h1>Dashboard</h1><Chips /></div>
      <section className="next">
        <Pip mood={today ? 'cheer' : 'happy'} size={104} />
        <div>
          <p>{next ? `${course.name}: ${next.unit.title}` : course.name}</p>
          <h2>{next ? next.lesson.title : 'You finished every lesson!'}</h2>
        </div>
        {next ? <button onClick={() => start(lessonSession(course, next.unit, next.lesson))}>{Object.keys(l.best).length ? 'Continue' : 'Start'}</button> : <button onClick={() => go('games')}>Go to games</button>}
      </section>
      <div className="cards">
        <div>
          <Quests />
          <section className="card">
            <h2>Level {lv.level}</h2>
            <Bar value={lv.into / lv.need} label="Progress to the next level" />
            <p>{lv.need - lv.into} XP to level {lv.level + 1}</p>
            <h2>{course.name}</h2>
            <Bar value={passed / course.units.length} label={`${course.name} progress`} />
            <p>{Math.round((passed / course.units.length) * 100)}% done, {passed} of {course.units.length} units passed</p>
          </section>
          <Yesterday go={go} />
        </div>
        <div>
          <StreakCard run={streak(s.days)} />
          <MostPlayed go={go} />
        </div>
      </div>
    </div>
  )
}

export function Learner({ course, start, go }: PageProps) {
  const l = courseState(useStore())
  return (
    <div className="page learner">
      <h1 className="sr">Learner</h1>
      <div className="topline"><Books /><Chips /></div>
      <SoundNotice />
      <Path key={course.code} course={course} l={l} start={start} go={go} />
    </div>
  )
}

function Quests() {
  const list = quests(useStore())
  return (
    <section className="card quests">
      <h2>Today's quests</h2>
      <ul>{list.map((q) => (
        <li key={q.id} className={q.claimed ? 'claimed' : ''}>
          <div><b>{q.title}</b><Bar value={q.have / q.need} label={q.title} /></div>
          {q.claimed ? <span className="got"><Icon name="check" /><span className="sr">Collected</span></span>
            : q.have >= q.need ? <button className="collect" onClick={() => { claim(q.id); sfx.reward() }}>+{q.reward} XP</button>
            : <small>{q.have}/{q.need}</small>}
        </li>
      ))}</ul>
    </section>
  )
}
function StreakCard({ run }: { run: number }) {
  const { days } = useStore()
  const week = Array.from({ length: 7 }, (_, i) => dayBefore(new Date(), 6 - i))
  return (
    <section className="card">
      <h2>{run ? `${run}-day streak` : 'Start a streak'}</h2>
      <ol className="week">{week.map((d) => { const on = !!days[dayKey(d)]; return <li key={dayKey(d)}><span className="box">{on && <Tick />}</span><small aria-hidden="true">{d.toLocaleDateString('en', { weekday: 'narrow' })}</small><span className="sr">{d.toLocaleDateString('en', { weekday: 'long' })}: {on ? 'practised' : 'no practice'}</span></li> })}</ol>
      {!days[dayKey()] && <p>{run ? 'Answer one question today to keep it.' : 'Answer one question today to begin.'}</p>}
    </section>
  )
}

function Yesterday({ go }: { go: (p: string) => void }) {
  const s = useStore()
  const day = dayKey(dayBefore())
  const list = dayTotals(s.log, day)
  const sum = list.reduce((a, e) => ({ sec: a.sec + e.seconds, right: a.right + e.right, total: a.total + e.total }), { sec: 0, right: 0, total: 0 })
  return (
    <section className="card">
      <h2>Yesterday</h2>
      {list.length ? <>
        <p>You practised for {minutes(sum.sec)}{sum.total > 0 && ` and got ${sum.right} of ${sum.total} right`}.</p>
        <ul className="rows">{list.map((e) => (
          <li key={e.key}><span><b>{e.title}</b><small>{e.kind === 'lesson' ? 'Lesson' : times(e.rounds)} in {COURSES[e.course].name}</small></span><span>{e.total > 0 && <b>{e.right}/{e.total}</b>}<small>{minutes(e.seconds)}</small></span></li>
        ))}</ul>
      </> : <p>{s.log.length ? 'No practice yesterday. A two-minute round today gets you going again.' : 'What you do today will be listed here tomorrow.'} <button className="link" onClick={() => go('games')}>Go to games</button></p>}
    </section>
  )
}
function MostPlayed({ go }: { go: (p: string) => void }) {
  const games = gameTotals(useStore().log)
  const top = games[0]
  return (
    <section className="card">
      <h2>Most played game</h2>
      {top ? <>
        <p><b className="top">{top.title}</b> {times(top.rounds)}, {minutes(top.seconds)} in total{top.total > 0 && `, ${Math.round((top.right / top.total) * 100)}% right`}.</p>
        <ul className="ranks">{games.slice(0, 5).map((g) => <li key={g.key}><span>{g.title}</span><Bar value={g.rounds / top.rounds} label={`${g.title}, ${times(g.rounds)}`} /><small>{times(g.rounds)}</small></li>)}</ul>
      </> : <p>Your favourite game will show here, with how many rounds and minutes you have played. <button className="link" onClick={() => go('games')}>See the games</button></p>}
    </section>
  )
}

const LOOK: Record<LessonKind, IconName> = { letters: 'trace', words: 'flashcards', sentences: 'builder', dialogue: 'conversation', reading: 'reading', check: 'star', exam: 'trophy' }
/** How far each step of the path sits from the middle. */
const BEND = [0, 1, 1.5, 1, 0, -1, -1.5, -1]
const stars = (best: number) => (best >= 1 ? 3 : best >= 0.85 ? 2 : 1)

function Path({ course, l, start, go }: { course: Course; l: CourseState; start: Start; go: (p: string) => void }) {
  const next = nextLesson(l, course.units)
  const sections = [...new Set(course.units.map((u) => u.section))]
  const [sec, setSec] = useState(next?.unit.section ?? sections[0])
  const [open, setOpen] = useState<string>()
  const units = course.inOrder ? course.units.filter((u) => u.section === sec) : course.units
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(undefined) }
    const away = (e: PointerEvent) => { if (!(e.target as Element).closest('.spot')) setOpen(undefined) }
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', away)
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('pointerdown', away) }
  }, [open])
  let n = 0
  return (
    <section className="path" aria-label="Lessons">
      {course.inOrder && <div className="levels" role="group" aria-label="Level">{sections.map((x) => {
        const us = course.units.filter((u) => u.section === x)
        return <button key={x} aria-pressed={x === sec} onClick={() => { setSec(x); setOpen(undefined) }}>{us.every((u) => unitDone(l, u)) ? <Icon name="check" /> : null}{x}<span className="sr"> {LEVELS[x]}</span></button>
      })}</div>}
      {course.inOrder && <p className="level-name">{sec}: {LEVELS[sec]}</p>}
      {!next && <div className="all-done"><Pip mood="cheer" /><p>You finished {course.name}! Keep it fresh with games.</p><button className="primary" onClick={() => go('games')}>Go to games</button></div>}
      {units.map((u, k) => {
        const isOpen = unitOpen(l, course, course.units.indexOf(u))
        return (
          <section key={u.id} className={`unit ${isOpen ? '' : 'shut'} ${unitDone(l, u) ? 'done' : ''}`}>
            <header><div><small>{u.lessons.length === 1 ? 'Test' : course.inOrder ? `Unit ${k + 1}` : u.section}</small><h2>{u.title}</h2><p>{u.goal.replace(/\.$/, '')}</p></div>{unitDone(l, u) ? <Icon name="trophy" /> : !isOpen && <Icon name="lock" />}</header>
            <ol>{u.lessons.map((x) => {
              const here = next?.lesson === x
              const bend = BEND[n++ % BEND.length]
              return <Spot key={x.id} {...{ course, unit: u, lesson: x, here, bend, isOpen, start }} best={l.best[x.id]} done={lessonDone(l, x)} open={open === x.id} toggle={() => { sfx.tap(); setOpen(open === x.id ? undefined : x.id) }} />
            })}</ol>
          </section>
        )
      })}
    </section>
  )
}
function Spot({ course, unit, lesson, best, done, here, bend, isOpen, open, toggle, start }: { course: Course; unit: Unit; lesson: Lesson; best?: number; done: boolean; here: boolean; bend: number; isOpen: boolean; open: boolean; toggle: () => void; start: Start }) {
  const pop = useRef<HTMLDivElement>(null)
  useEffect(() => { if (open) pop.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [open])
  const got = done && best !== undefined ? stars(best) : 0
  return (
    <li className={`spot ${done ? 'done' : ''} ${here ? 'here' : ''} ${lesson.kind === 'check' || lesson.kind === 'exam' ? 'big' : ''}`} style={{ '--bend': bend } as React.CSSProperties}>
      {here && !open && <span className="start-flag" aria-hidden="true">Start</span>}
      {here && <span className={`buddy ${bend > 0 ? 'left' : 'right'}`}><Pip size={78} /></span>}
      <button className="dot" aria-expanded={open} aria-label={`${lesson.title}${!isOpen ? ', locked' : done ? ', done' : here ? ', next lesson' : ''}`} onClick={toggle}><Icon name={isOpen ? (done && lesson.kind !== 'check' && lesson.kind !== 'exam' ? 'check' : LOOK[lesson.kind]) : 'lock'} solid={isOpen && lesson.kind === 'check'} /></button>
      {got > 0 && <span className="stars" aria-label={`${got} of 3 stars`} role="img">{[1, 2, 3].map((i) => <Icon key={i} name="star" solid={i <= got} />)}</span>}
      {open && <div ref={pop} className={`pop ${isOpen ? '' : 'shut'}`}>
        <b>{lesson.title}</b>
        <p>{!isOpen ? 'Pass the unit before this one to open it.' : lesson.kind === 'check' && !done && !here ? 'Know this already? Pass it to jump ahead.' : best !== undefined ? `Your best is ${Math.round(best * 100)}%. ${best < 1 ? 'Get everything right for 3 stars.' : 'Perfect!'}` : unit.goal.replace(/\.$/, '') + '.'}</p>
        {isOpen && <button autoFocus onClick={() => start(lessonSession(course, unit, lesson))}>{done ? 'Play again' : 'Start'}</button>}
      </div>}
    </li>
  )
}
