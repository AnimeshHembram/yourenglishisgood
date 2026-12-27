import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { PageProps } from '../app-types'
import { Icon, type IconName } from '../components/Icon'
import { Pip } from '../components/Pip'
import { Sheet } from '../components/Sheet'
import { SoundNotice } from '../components/Sound'
import { TopBar } from '../components/TopBar'
import { LEVELS } from '../content'
import { sfx } from '../core/effects'
import { courseState, lessonDone, nextLesson, unitDone, unitOpen, useStore } from '../core/store'
import type { Lesson, LessonKind, Unit } from '../core/types'
import { lessonSession } from '../player/session'

export function Learner(p: PageProps) {
  return (
    <div className="page learner">
      <TopBar title="Learner" />
      <SoundNotice />
      <Path key={p.course.code} {...p} />
    </div>
  )
}

const LOOK: Record<LessonKind, IconName> = { letters: 'trace', words: 'flashcards', sentences: 'builder', dialogue: 'conversation', reading: 'reading', check: 'star', exam: 'trophy' }
/** How far each step of the path sits from the middle. */
const BEND = [0, 1, 1.5, 1, 0, -1, -1.5, -1]
const stars = (best: number) => (best >= 1 ? 3 : best >= 0.85 ? 2 : 1)
const isTest = (x: Lesson) => x.kind === 'check' || x.kind === 'exam'

function Path({ course, start, go }: PageProps) {
  const l = courseState(useStore())
  const next = nextLesson(l, course.units)
  const sections = [...new Set(course.units.map((u) => u.section))]
  const [sec, setSec] = useState(next?.unit.section ?? sections[0])
  const [picked, setPicked] = useState<{ unit: Unit; lesson: Lesson }>()
  const units = course.inOrder ? course.units.filter((u) => u.section === sec) : course.units
  const here = useRef<HTMLLIElement>(null)
  // Come back to where the learner is, not to the top of a long path.
  useEffect(() => {
    const r = here.current?.getBoundingClientRect()
    if (r && r.bottom > window.innerHeight - 90) here.current!.scrollIntoView({ block: 'center' })
  }, [])
  let n = 0
  return (
    <section className="path" aria-label="Lessons">
      {course.inOrder && <div className="levels" role="group" aria-label="Level">{sections.map((x) => {
        const done = course.units.filter((u) => u.section === x).every((u) => unitDone(l, u))
        return <button key={x} className={done ? 'done' : ''} aria-pressed={x === sec} onClick={() => setSec(x)}>{x}<span className="sr"> {LEVELS[x]}{done ? ', finished' : ''}</span></button>
      })}</div>}
      {course.inOrder && <p className="level-name">{sec}: {LEVELS[sec]}</p>}
      {!next && <div className="all-done"><Pip mood="cheer" /><p>You finished {course.name}! Keep it fresh with games.</p><button className="primary" onClick={() => go('games')}>Go to games</button></div>}
      {units.map((u, k) => {
        const open = unitOpen(l, course, course.units.indexOf(u))
        const passed = unitDone(l, u)
        return (
          <section key={u.id} className={`unit ${open ? '' : 'shut'}`}>
            <header><div><small>{u.lessons.length === 1 ? 'Test' : course.inOrder ? `Unit ${k + 1}` : u.section}</small><h2>{u.title}</h2><p>{u.goal.replace(/\.$/, '')}</p></div>{passed ? <Icon name="trophy" /> : !open && <Icon name="lock" />}</header>
            <ol>{u.lessons.map((x) => {
              const at = next?.lesson === x
              const done = lessonDone(l, x)
              const got = done && l.best[x.id] !== undefined ? stars(l.best[x.id]) : 0
              const bend = BEND[n++ % BEND.length]
              return (
                <li key={x.id} ref={at ? here : undefined} className={`spot ${done ? 'done' : ''} ${at ? 'here' : ''} ${isTest(x) ? 'big' : ''}`} style={{ '--bend': bend } as CSSProperties}>
                  {at && <><span className="start-flag" aria-hidden="true">Start</span><span className={`buddy ${bend > 0 ? 'left' : 'right'}`}><Pip size={78} /></span></>}
                  <button className="dot" aria-haspopup="dialog" aria-label={`${x.title}${!open ? ', locked' : done ? ', done' : at ? ', next lesson' : ''}`} onClick={() => { sfx.tap(); setPicked({ unit: u, lesson: x }) }}><Icon name={!open ? 'lock' : done && !isTest(x) ? 'check' : LOOK[x.kind]} solid={open && x.kind === 'check'} /></button>
                  {got > 0 && <span className="stars" role="img" aria-label={`${got} of 3 stars`}>{[1, 2, 3].map((i) => <Icon key={i} name="star" solid={i <= got} />)}</span>}
                </li>
              )
            })}</ol>
          </section>
        )
      })}
      {picked && <LessonSheet {...picked} onClose={() => setPicked(undefined)} />}
    </section>
  )

  function LessonSheet({ unit, lesson, onClose }: { unit: Unit; lesson: Lesson; onClose: () => void }) {
    const open = unitOpen(l, course, course.units.indexOf(unit))
    const best = l.best[lesson.id]
    const jump = lesson.kind === 'check' && !lessonDone(l, lesson) && next?.lesson !== lesson
    return (
      <Sheet title={lesson.title} tone={open ? 'tinted' : undefined} onClose={onClose}>
        <p>{!open ? 'Pass the unit before this one to open it.' : jump ? 'Know this already? Pass it to jump ahead.' : best !== undefined ? `Your best is ${Math.round(best * 100)}%. ${best < 1 ? 'Get everything right for 3 stars.' : 'Perfect!'}` : `${unit.goal.replace(/\.$/, '')}.`}</p>
        {open ? <button autoFocus onClick={() => start(lessonSession(course, unit, lesson))}>{lessonDone(l, lesson) ? 'Play again' : 'Start'}</button> : <button autoFocus onClick={onClose}>OK</button>}
      </Sheet>
    )
  }
}
