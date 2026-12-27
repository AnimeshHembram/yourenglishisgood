import { InstallCard } from '../components/Install'
import { Icon, Tick } from '../components/Icon'
import { Bar } from '../components/Paper'
import { Pip } from '../components/Pip'
import { TopBar } from '../components/TopBar'
import type { Go, PageProps } from '../app-types'
import { COURSES } from '../content'
import { sfx } from '../core/effects'
import { claim, courseState, dayBefore, dayKey, dayTotals, gameTotals, levelOf, minutes, nextLesson, quests, streak, unitDone, useStore } from '../core/store'
import { lessonSession } from '../player/session'

const times = (n: number) => `${n} ${n === 1 ? 'round' : 'rounds'}`

export function Dashboard({ course, start, go }: PageProps) {
  const s = useStore()
  const l = courseState(s)
  const lv = levelOf(s.points)
  const next = nextLesson(l, course.units)
  const passed = course.units.filter((u) => unitDone(l, u)).length
  const today = s.days[dayKey()] ?? 0
  return (
    <div className="page dash">
      <TopBar title="Dashboard" />
      <section className="next">
        <Pip mood={today ? 'cheer' : 'happy'} size={104} />
        <div>
          <p>{next ? `${course.name}: ${next.unit.title}` : course.name}</p>
          <h2>{next ? next.lesson.title : 'You finished every lesson!'}</h2>
        </div>
        {next ? <button onClick={() => start(lessonSession(course, next.unit, next.lesson))}>{Object.keys(l.best).length ? 'Continue' : 'Start'}</button> : <button onClick={() => go('games')}>Go to games</button>}
      </section>
      <InstallCard dismiss />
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

function Yesterday({ go }: { go: Go }) {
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
function MostPlayed({ go }: { go: Go }) {
  const s = useStore()
  const games = gameTotals(s.log, s.past)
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

