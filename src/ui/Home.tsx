import { useState } from 'react'
import { COURSES, LEVELS } from '../content'
import { canPlay } from '../engine/audio'
import { lessonSteps } from '../engine/exercises'
import { courseState, dayBefore, dayKey, dayTotals, gameTotals, lessonDone, levelOf, minutes, nextLesson, streak, unitDone, unitOpen, useStore, type CourseState } from '../engine/store'
import type { Course, Lesson, Unit } from '../engine/types'
import { Bar, Books, Icon, Ruled, sizeFor, SoundNotice, Tick } from './common'
import type { PageProps, Start } from './pages'
import type { Session } from './Player'

const lessonSession = (course: Course, unit: Unit, lesson: Lesson) => (): Session =>
  ({ title: lesson.kind === 'exam' ? unit.title : `${unit.title}: ${lesson.title}`, lesson, steps: lessonSteps(course, lesson, canPlay()) })
const times = (n: number) => `${n} ${n === 1 ? 'round' : 'rounds'}`

export function Home({ course, start, go }: PageProps) {
  const s = useStore()
  const l = courseState(s)
  const next = nextLesson(l, course.units)
  const today = s.days[dayKey()] ?? 0
  const run = streak(s.days)
  const lv = levelOf(s.points)
  const week = Array.from({ length: 7 }, (_, i) => dayBefore(new Date(), 6 - i))
  const passed = course.units.filter((u) => unitDone(l, u)).length
  return (
    <div className="page">
      <h1 className="sr">Learner</h1>
      <Books />
      <section className="hero">
        {next ? <>
          <Ruled size={sizeFor(next.unit.head)} as="div">{next.unit.head}</Ruled>
          <div className="hero-act">
            <h2>{next.unit.title}</h2>
            <p>{next.unit.goal}.</p>
            <button className="primary large" onClick={() => start(lessonSession(course, next.unit, next.lesson))}>{Object.keys(l.best).length ? 'Continue' : 'Start'}: {next.lesson.title}</button>
          </div>
        </> : <div className="hero-act"><h2>You have finished {course.name}</h2><p>Keep it fresh with games, or open another course above.</p><button className="primary large" onClick={() => go('games')}>Go to games</button></div>}
      </section>
      <SoundNotice />

      <div className="stats">
        <section>
          <h2>Streak</h2>
          <p className="figure">{run} {run === 1 ? 'day' : 'days'}</p>
          <ol className="week">{week.map((d) => { const on = !!s.days[dayKey(d)]; return <li key={dayKey(d)} className={on ? 'on' : ''}><span className="box">{on && <Tick />}</span><small aria-hidden="true">{d.toLocaleDateString('en', { weekday: 'narrow' })}</small><span className="sr">{d.toLocaleDateString('en', { weekday: 'long' })}: {on ? 'practised' : 'no practice'}</span></li> })}</ol>
        </section>
        <section>
          <h2>Level</h2>
          <p className="figure">{lv.level}</p>
          <Bar value={lv.into / lv.need} label="Progress to the next level" />
          <p>{lv.need - lv.into} points to level {lv.level + 1}. A right answer is worth 10.</p>
        </section>
        <section>
          <h2>Progress</h2>
          <p className="figure">{Math.round((passed / course.units.length) * 100)}%</p>
          <Bar value={passed / course.units.length} label={`${course.name} progress`} />
          <p>{passed} of {course.units.length} units passed in {course.name}. {today >= s.settings.goal ? `Daily goal reached with ${today} answers.` : `Today: ${today} of ${s.settings.goal} answers.`}</p>
        </section>
      </div>

      <div className="duo"><Yesterday go={go} /><MostPlayed go={go} /></div>
      <Path key={course.code} course={course} l={l} start={start} />
    </div>
  )
}

function Yesterday({ go }: { go: (p: string) => void }) {
  const s = useStore()
  const day = dayKey(dayBefore())
  const list = dayTotals(s.log, day)
  const sum = list.reduce((a, e) => ({ sec: a.sec + e.seconds, right: a.right + e.right, total: a.total + e.total }), { sec: 0, right: 0, total: 0 })
  return (
    <section>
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
    <section>
      <h2>Most played game</h2>
      {top ? <>
        <p><b className="top">{top.title}</b> {times(top.rounds)}, {minutes(top.seconds)} in total{top.total > 0 && `, ${Math.round((top.right / top.total) * 100)}% right`}.</p>
        <ul className="ranks">{games.slice(0, 5).map((g) => <li key={g.key}><span>{g.title}</span><Bar value={g.rounds / top.rounds} label={`${g.title}, ${times(g.rounds)}`} /><small>{times(g.rounds)}</small></li>)}</ul>
      </> : <p>Your favourite game will show here, with how many rounds and minutes you have played. <button className="link" onClick={() => go('games')}>See the games</button></p>}
    </section>
  )
}

function Path({ course, l, start }: { course: Course; l: CourseState; start: Start }) {
  const current = nextLesson(l, course.units)?.unit
  const [open, setOpen] = useState(current?.id)
  const sections = [...new Set(course.units.map((u) => u.section))]
  return (
    <section className="path">
      <h2>{course.name} lessons</h2>
      {sections.map((sec) => {
        const units = course.units.filter((u) => u.section === sec)
        const done = units.filter((u) => unitDone(l, u)).length
        return (
          <details key={sec} open={!course.inOrder || sec === current?.section}>
            <summary><b>{sec}</b> {LEVELS[sec] ?? ''} <small>{done === units.length ? 'Done' : `${done} of ${units.length}`}</small></summary>
            <ol>{units.map((u) => {
              const isOpen = unitOpen(l, course, course.units.indexOf(u))
              const isDone = unitDone(l, u)
              return (
                <li key={u.id}>
                  <button className="unit" disabled={!isOpen} aria-expanded={isOpen ? open === u.id : undefined} onClick={() => setOpen(open === u.id ? undefined : u.id)}>
                    <span className="box">{isDone ? <Tick /> : !isOpen && <Icon name="lock" />}</span>
                    <span><b>{u.title}</b><small>{isOpen ? u.goal : 'Pass the unit before this one to open it'}</small></span>
                    {isDone ? <span className="sr">Passed</span> : isOpen && u.lessons.length > 1 && <small className="count">{u.lessons.filter((x) => lessonDone(l, x)).length}/{u.lessons.length}</small>}
                  </button>
                  {isOpen && open === u.id && <ul className="lessons">{u.lessons.map((x) => {
                    const best = l.best[x.id]
                    return <li key={x.id}><button onClick={() => start(lessonSession(course, u, x))}><span>{x.title}{x.kind === 'check' && !isDone && <small>Know this already? Pass it to move on.</small>}</span><small>{best === undefined ? 'Start' : `Best ${Math.round(best * 100)}%`}</small></button></li>
                  })}</ul>}
                </li>
              )
            })}</ol>
          </details>
        )
      })}
    </section>
  )
}
