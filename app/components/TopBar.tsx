import { useState } from 'react'
import { CODES, COURSES } from '../content'
import { courseStage, courseState, dayKey, levelOf, setCourse, streak, useStore } from '../core/store'
import { Icon } from './Icon'
import { courseFeature } from '../plans'
import { PlusMark } from './Plus'
import { Sheet } from './Sheet'

/** The course on the left, the learner's streak, XP and level on the right. */
export function TopBar({ title }: { title: string }) {
  const s = useStore()
  const [picking, setPicking] = useState(false)
  return (
    <header className="topbar">
      <h1>{title}</h1>
      <button className="course" aria-haspopup="dialog" onClick={() => setPicking(true)}><span>{COURSES[s.course!].name}</span><Icon name="down" /></button>
      <ul className="chips">
        <li className={`flame ${s.days[dayKey()] ? '' : 'cold'}`}><Icon name="flame" solid /><b>{streak(s.days)}</b><span className="sr">day streak</span></li>
        <li className="xp"><Icon name="bolt" solid /><b>{s.points}</b><span className="unit-name"> XP</span></li>
        <li className="lvl"><Icon name="star" solid /><span className="unit-name">Level </span><b>{levelOf(s.points).level}</b></li>
      </ul>
      {picking && <CourseSheet onClose={() => setPicking(false)} />}
    </header>
  )
}
export function CourseSheet({ onClose }: { onClose: () => void }) {
  const s = useStore()
  return (
    <Sheet title="Choose a course" onClose={onClose}>
      <ul className="books">{CODES.map((c) => {
        const l = s.courses[c]
        return <li key={c}><button data-book={c} aria-pressed={s.course === c} onClick={() => { setCourse(c); onClose() }}><span><b>{COURSES[c].name}</b><small>{l ? courseStage(courseState({ ...s, course: c }), COURSES[c]) : 'Not started'}</small><PlusMark needs={[courseFeature(c)]} /></span>{s.course === c && <Icon name="check" />}</button></li>
      })}</ul>
      <p className="quiet">Each course keeps its own progress. Your streak and XP count for all of them.</p>
    </Sheet>
  )
}
