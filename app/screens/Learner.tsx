import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { PageProps } from '../app-types'
import { Icon, LESSON_ICON, type IconName } from '../components/Icon'
import { Pip } from '../components/Pip'
import { Sheet } from '../components/Sheet'
import { PlusMark } from '../components/Plus'
import { SoundNotice } from '../components/Sound'
import { TopBar } from '../components/TopBar'
import { LEVELS } from '../content'
import { sfx } from '../core/effects'
import { dueItems, REVIEW_SIZE, reviewRound } from '../core/games'
import { courseState, get, lessonDone, nextLesson, unitDone, unitOpen, useStore } from '../core/store'
import type { Lesson, Unit } from '../core/types'
import { lessonNeeds } from '../core/needs'
import { courseFeature } from '../plans'
import { canPlay, useVoices } from '../core/voice'
import { lessonSession } from '../player/session'
import { Notebook } from './Notebook'
import { Progress } from './Progress'
import { Report } from './Report'
import { Revision } from './Revision'
import { Roadmap } from './Roadmap'
import { Speaking } from './Speaking'
import { Toolkit } from './Toolkit'

const PARTS: [string, string, IconName][] = [['', 'Lessons', 'learn'], ['roadmap', 'Roadmap', 'map'], ['notebook', 'Notebook', 'notebook'], ['progress', 'Progress', 'progress']]
/** The larger tools have a page of their own, without the tabs. */
const TOOLS = { revision: Revision, report: Report, speaking: Speaking, toolkit: Toolkit }
export function Learner(p: PageProps) {
  if (p.sub && Object.hasOwn(TOOLS, p.sub)) { const Tool = TOOLS[p.sub as keyof typeof TOOLS]; return <div className="page learner"><TopBar title="Learner" /><Tool key={p.course.code} {...p} /></div> }
  const part = PARTS.some(([id]) => id === p.sub) ? p.sub! : ''
  return (
    <div className="page learner">
      <TopBar title="Learner" />
      <div className="learn-parts" role="navigation" aria-label="Learner">{PARTS.map(([id, name, icon]) => <a key={id} href={`#/learn${id && `/${id}`}`} aria-current={part === id ? 'page' : undefined}><Icon name={icon} /><span>{name}</span></a>)}</div>
      {part === 'roadmap' ? <Roadmap key={p.course.code} {...p} /> : part === 'notebook' ? <Notebook key={p.course.code} {...p} /> : part === 'progress' ? <Progress key={p.course.code} {...p} /> : <>
        <SoundNotice />
        <Today {...p} />
        <div className="tool-links">
          <a className="tool-link" href="#/learn/revision"><Icon name="revision" /><span><b>Smart revision</b></span><PlusMark needs={['plus.revision']} /></a>
          {p.course.code === 'work' && <a className="tool-link" href="#/learn/toolkit"><Icon name="write" /><span><b>Career toolkit</b></span><PlusMark needs={['plus.toolkit']} /></a>}
        </div>
        <Path key={p.course.code} {...p} />
      </>}
    </div>
  )
}
/** Things that were learned and are about to be forgotten come first. */
function Today({ course, start }: PageProps) {
  const l = courseState(useStore())
  useVoices()
  const due = dueItems(course, l)
  if (!due.length) return null
  return (
    <section className="review-now">
      <Icon name="revision" />
      <div><h2>Today's review</h2><p>{due.length === 1 ? '1 thing is' : `${due.length} things are`} ready to review{due.length > REVIEW_SIZE && `. This round takes ${REVIEW_SIZE}`}.</p></div>
      <button className="primary" onClick={() => start(['review'], () => reviewRound(course, dueItems(course, courseState(get())), canPlay()))}>Review</button>
    </section>
  )
}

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
  // Come back to where the learner is when that is far down, but leave today's review in sight otherwise.
  useEffect(() => {
    const r = here.current?.getBoundingClientRect()
    if (r && r.top > window.innerHeight * 1.3) here.current!.scrollIntoView({ block: 'center' })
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
                  <button className="dot" aria-haspopup="dialog" aria-label={`${x.title}${!open ? ', locked' : done ? ', done' : at ? ', next lesson' : ''}`} onClick={() => { sfx.tap(); setPicked({ unit: u, lesson: x }) }}><Icon name={!open ? 'lock' : done && !isTest(x) ? 'check' : LESSON_ICON[x.kind]} solid={open && x.kind === 'check'} /></button>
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
    const needs = lessonNeeds(course, unit)
    const jump = lesson.kind === 'check' && !lessonDone(l, lesson) && next?.lesson !== lesson
    return (
      <Sheet title={lesson.title} tone={open ? 'tinted' : undefined} onClose={onClose}>
        <p>{!open ? 'Pass the unit before this one to open it.' : jump ? 'Know this already? Pass it to jump ahead.' : best !== undefined ? `Your best is ${Math.round(best * 100)}%. ${best < 1 ? 'Get everything right for 3 stars.' : 'Perfect!'}` : `${unit.goal.replace(/\.$/, '')}.`}</p>
        {open && <PlusMark needs={[courseFeature(course.code), ...needs]} />}
        {open ? <button autoFocus onClick={() => start(needs, lessonSession(course, unit, lesson))}>{lessonDone(l, lesson) ? 'Play again' : 'Start'}</button> : <button autoFocus onClick={onClose}>OK</button>}
      </Sheet>
    )
  }
}
