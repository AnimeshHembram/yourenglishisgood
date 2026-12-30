import type { PageProps } from '../app-types'
import { Icon } from '../components/Icon'
import { MyPlan } from './MyPlan'
import { Bar } from '../components/Paper'
import { roadmap } from '../core/roadmap'
import { courseState, unitDone, useStore } from '../core/store'
import { lessonNeeds } from '../core/needs'
import { lessonSession } from '../player/session'

const lessons = (n: number) => `${n} ${n === 1 ? 'lesson' : 'lessons'}`
/** The whole course on one page: what is done, where you are and what comes after. */
export function Roadmap(p: PageProps) {
  const { course, start } = p
  const l = courseState(useStore())
  const { stages, next, lessonsLeft } = roadmap(course, l)
  const here = stages.find((s) => s.state === 'here')
  return (
    <section className="roadmap" aria-label="Roadmap">
      {next && here ? <div className="rm-now">
        <div><small>You are here</small><h2>{course.inOrder ? here.title : next.unit.title}</h2><p>Next: {course.inOrder && `${next.unit.title}, `}{next.lesson.title}</p></div>
        <button className="primary" onClick={() => start(lessonNeeds(course, next.unit), lessonSession(course, next.unit, next.lesson))}>Continue</button>
      </div> : <div className="rm-now"><div><h2>You reached the end of {course.name}</h2><p>Keep it fresh with games and today's review.</p></div></div>}
      <MyPlan {...p} />
      <h2 className="rm-road">The whole road</h2>
      <ol className="rm-stages">{stages.map((s) => (
        <li key={s.id} className={s.state}>
          <span className="rm-mark" aria-hidden="true">{s.state === 'done' ? <Icon name="check" /> : s.state === 'here' ? <Icon name="star" solid /> : ''}</span>
          <details open={s.state === 'here'}>
            <summary><b>{s.title}<span className="sr">{s.state === 'done' ? ', finished' : s.state === 'here' ? ', you are here' : ''}</span></b>{s.goal && <span>{s.goal}</span>}<Bar value={s.done / s.units.length} label={`${s.title}, units finished`} /><small>{s.done} of {s.units.length} units{s.lessonsLeft > 0 && `, ${lessons(s.lessonsLeft)} to go`}</small></summary>
            <ul>{s.units.map((u) => { const done = unitDone(l, u); return <li key={u.id} className={done ? 'done' : ''}>{done ? <Icon name="check" /> : <i aria-hidden="true" />}<span>{u.title}{done && <span className="sr">, finished</span>}</span></li> })}</ul>
          </details>
        </li>
      ))}</ol>
      {lessonsLeft > 0 && <p className="quiet">{lessons(lessonsLeft)} to the end of {course.name}. If you already know a unit, open its unit check in Lessons and pass it to jump ahead.</p>}
    </section>
  )
}
