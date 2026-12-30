import { useEffect, useState } from 'react'
import type { PageProps } from '../app-types'
import { Icon, type IconName } from '../components/Icon'
import { Bar } from '../components/Paper'
import { PlusOnly } from '../components/PlusOnly'
import { MOCKS } from '../content/mocks'
import { comprehensionRound } from '../core/comprehension'
import { games, dueItems, reviewRound, skillRound } from '../core/games'
import { lessonNeeds } from '../core/needs'
import { doneTasks, forecast, makeTasks, MINUTES, type Study, type Task, type TaskKind } from '../core/plan'
import { courseState, dayKey, get, nextLesson, setStudy, useStore } from '../core/store'
import { canPlay } from '../core/voice'
import { lessonSession } from '../player/session'

const ICON: Record<TaskKind, IconName> = { review: 'revision', mistakes: 'mistakes', skill: 'progress', lesson: 'learn', dictation: 'dictation', talk: 'say', test: 'trophy' }
const DAYS = [1, 2, 3, 4, 5, 6, 0]
const dayName = (d: number, style: 'short' | 'long') => new Date(2026, 1, 1 + d).toLocaleDateString('en', { weekday: style })
const long = (key: string) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }

export function MyPlan(p: PageProps) {
  return <PlusOnly need="plus.plan" about="A plan made for you: choose your days, your time and the date you want to be ready. Every day it picks the tasks that help you most and says why."><Inner {...p} /></PlusOnly>
}
function Inner({ course, start, go, openTest }: PageProps) {
  const s = useStore()
  const study = s.study[course.code]
  const [editing, setEditing] = useState(false)
  const today = dayKey()
  // Made once a day, when the page is first opened.
  useEffect(() => { if (study && study.today?.day !== today) setStudy(course.code, { ...study, today: { day: today, tasks: makeTasks(course, get(), study, canPlay()) } }) }, [study, today, course])
  if (!study || editing) return <Setup old={study} course={course.name} onCancel={editing ? () => setEditing(false) : undefined} onRemove={editing ? () => { setStudy(course.code); setEditing(false) } : undefined}
    onSave={(x) => { setStudy(course.code, { ...x, today: { day: today, tasks: makeTasks(course, get(), x, canPlay()) } }); setEditing(false) }} />
  const tasks = study.today?.day === today ? study.today.tasks : []
  const done = doneTasks(tasks, s.log, course.code), n = done.filter(Boolean).length
  const f = forecast(course, s, study), off = !study.days.includes(new Date().getDay())
  const run = (t: Task) => {
    const l = courseState(get()), sound = canPlay()
    if (t.kind === 'review') { if (dueItems(course, l).length) start(['review'], () => reviewRound(course, dueItems(course, courseState(get())), canPlay())); else go('learn') }
    else if (t.kind === 'skill') start(['practice'], () => skillRound(course, courseState(get()), t.skill!, canPlay()))
    else if (t.kind === 'dictation') start(['dictation'], () => comprehensionRound(course, courseState(get()), get().log, 'questions', canPlay()))
    else if (t.kind === 'talk') window.location.hash = '/learn/speaking'
    else if (t.kind === 'test') { const list = MOCKS.filter((m) => m.course === course.code); openTest(list.find((m) => !s.attempts.some((a) => a.mock === m.id)) ?? list[0]) }
    else if (t.kind === 'mistakes') { const g = games(course, l, sound).flatMap(([, x]) => x).find((x) => x.id === 'mistakes'); if (g && !g.blocked) start(['games', 'game.mistakes'], () => ({ title: g.title, game: g.id, steps: g.steps() })); else go('games') }
    else { const next = nextLesson(l, course.units); if (next) start(lessonNeeds(course, next.unit), lessonSession(course, next.unit, next.lesson)) }
  }
  return (
    <section className="my-plan" aria-label="Your plan">
      <header><h2>Your plan for today</h2><button className="link" onClick={() => setEditing(true)}>Change plan</button></header>
      {off && <p className="quiet">Today is a free day in your plan. These are here if you feel like it.</p>}
      <Bar value={tasks.length ? n / tasks.length : 0} label="Today's tasks done" />
      <ol>{tasks.map((t, i) => (
        <li key={i} className={done[i] ? 'done' : ''}><span className="mp-icon"><Icon name={done[i] ? 'check' : ICON[t.kind]} /></span><div><b>{t.title}</b><small>{t.why}</small></div><span className="mp-min">{t.minutes} min</span><button className={!done[i] && done.indexOf(false) === i ? 'primary' : ''} onClick={() => run(t)} aria-label={`${done[i] ? 'Again' : 'Start'}: ${t.title}`}>{done[i] ? 'Again' : 'Start'}</button></li>
      ))}</ol>
      {n === tasks.length && n > 0 && <p className="mp-good"><Icon name="trophy" /> All done for today. Well done!</p>}
      <div className="mp-goal">{!f.left ? <p>You have finished every lesson of {course.name}.</p> : <>
        <p><b>{f.left}</b> lessons left, about <b>{f.perWeek}</b> a week {f.measured ? 'at your pace of the last two weeks' : 'with this plan'}. You would finish around <b>{long(f.finish!)}</b>.</p>
        {study.target && (study.target < today ? <p>Your date, {long(study.target)}, has passed. Choose a new one.</p> : f.onTime ? <p className="mp-good"><Icon name="check" /> You are on time for {long(study.target)}.</p> : <p className="mp-late">To be ready by {long(study.target)} you need about {f.needed} lessons a week. Add a day or more minutes, or choose a later date.</p>)}
      </>}</div>
    </section>
  )
}
function Setup({ old, course, onSave, onCancel, onRemove }: { old?: Study; course: string; onSave: (x: Study) => void; onCancel?: () => void; onRemove?: () => void }) {
  const [days, setDays] = useState(old?.days ?? [1, 2, 3, 4, 5])
  const [minutes, setMinutes] = useState(old?.minutes ?? 20)
  const [target, setTarget] = useState(old?.target ?? '')
  return (
    <form className="my-plan" onSubmit={(e) => { e.preventDefault(); if (days.length) onSave({ days, minutes, ...(target && { target }) }) }}>
      <h2>{old ? 'Change your plan' : 'Make your plan'}</h2>
      {!old && <p className="quiet">For {course}. Each day it picks what helps you most, from your own results, and says why.</p>}
      <fieldset><legend>Which days?</legend><div className="opts">{DAYS.map((d) => <label key={d}><input type="checkbox" checked={days.includes(d)} onChange={(e) => setDays(e.target.checked ? [...days, d] : days.filter((x) => x !== d))} /><span><span aria-hidden="true">{dayName(d, 'short')}</span><span className="sr">{dayName(d, 'long')}</span></span></label>)}</div></fieldset>
      <fieldset><legend>How long each day?</legend><div className="opts">{MINUTES.map((m) => <label key={m}><input type="radio" name="minutes" checked={minutes === m} onChange={() => setMinutes(m)} /><span>{m} min</span></label>)}</div></fieldset>
      <label className="mp-date"><b>When do you want to be ready?</b><small>An exam, a trip or an interview. You can leave it empty.</small><input type="date" value={target} min={dayKey()} onChange={(e) => setTarget(e.target.value)} /></label>
      <button className="primary" disabled={!days.length}>{old ? 'Save' : 'Make my plan'}</button>
      {onCancel && <button type="button" onClick={onCancel}>Cancel</button>}
      {onRemove && <button type="button" className="link" onClick={onRemove}>Remove this plan</button>}
    </form>
  )
}
