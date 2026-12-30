import { MOCKS } from '../content/mocks'
import { PARTS } from './comprehension'
import { dueItems, SKILL_NAMES } from './games'
import { roadmap } from './roadmap'
import { courseState, dayBefore, dayKey, skillScores, type Entry, type State } from './store'
import type { Course, Skill } from './types'

/* The personal plan. It is made from the learner's own goal and results with plain rules, so the reason for each task can be shown. */
export type TaskKind = 'review' | 'mistakes' | 'skill' | 'lesson' | 'dictation' | 'talk' | 'test'
export interface Task { kind: TaskKind; skill?: Skill; minutes: number; title: string; why: string }
export interface Study {
  /** Days of the week, 0 for Sunday. */
  days: number[]
  minutes: number
  /** The day the learner wants to be ready, if there is one. */
  target?: string
  /** Today's tasks stay the same all day, so finishing one does not change the rest. */
  today?: { day: string; tasks: Task[] }
}
export const MINUTES = [10, 20, 30, 45]
const LESSON = 5

export function makeTasks(course: Course, s: State, study: Study, sound: boolean): Task[] {
  const l = courseState(s), { next, lessonsLeft } = roadmap(course, l)
  const due = dueItems(course, l).length, wrong = l.mistakes.length
  const ranked = skillScores(l).filter((x) => x.score !== undefined && x.score < 0.85 && (sound || x.skill !== 'listening')).sort((a, b) => a.score! - b.score!)
  const lesson = (n: number): Task => ({ kind: 'lesson', minutes: LESSON, title: n ? 'One more lesson' : `Lesson: ${next!.unit.title}`, why: n ? 'You have time for another step.' : 'The next step of your course.' })
  const wish: Task[] = []
  if (due >= 3) wish.push({ kind: 'review', minutes: 4, title: "Today's review", why: `${due} things you learned are ready to come back.` })
  if (next) wish.push(lesson(0))
  if (wrong >= 4) wish.push({ kind: 'mistakes', minutes: 4, title: 'Fix your mistakes', why: `${wrong} answers went wrong and are not fixed yet.` })
  if (ranked[0]) wish.push({ kind: 'skill', skill: ranked[0].skill, minutes: 5, title: `${SKILL_NAMES[ranked[0].skill]} practice`, why: `Your lowest skill: ${Math.round(ranked[0].score! * 100)}% right.` })
  const mocks = MOCKS.filter((m) => m.course === course.code), week = dayKey(dayBefore(new Date(), 7))
  if (study.minutes >= 45 && mocks.length && !s.attempts.some((a) => a.day > week && mocks.some((m) => m.id === a.mock))) wish.push({ kind: 'test', minutes: 25, title: 'A practice test', why: 'You have not taken one for a week.' })
  wish.push({ kind: 'dictation', minutes: 6, title: 'Dictation', why: 'Listening and writing in one round.' })
  if (next) for (let n = 1; n < Math.min(4, lessonsLeft); n++) wish.push(lesson(n))
  wish.splice(wish.findIndex((t) => t.kind === 'dictation') + 1, 0, { kind: 'talk', minutes: 5, title: 'Speak for a minute', why: 'Speaking needs regular practice.' })
  const out: Task[] = []
  let sum = 0
  for (const t of wish) if (!out.length || sum + t.minutes <= study.minutes + 1) { out.push(t); sum += t.minutes }
  return out
}
const matches = (t: Task, e: Entry) => t.kind === 'lesson' ? e.kind === 'lesson' && e.key !== 'comprehension'
  : t.kind === 'review' ? e.key === 'revision' || e.key === 'smart' : t.kind === 'mistakes' ? e.key === 'mistakes' : t.kind === 'skill' ? e.key === `skill:${t.skill}`
  : t.kind === 'dictation' ? e.key === 'comprehension' && (e.parts?.length ?? 0) >= PARTS.length - 1 : e.key.startsWith(`${t.kind}:`)
/** Which of today's tasks are done. Two lesson tasks need two finished lessons. */
export function doneTasks(tasks: Task[], log: Entry[], course: string, day = dayKey()): boolean[] {
  const left = log.filter((e) => e.day === day && e.course === course && e.done)
  return tasks.map((t) => { const at = left.findIndex((e) => matches(t, e)); if (at < 0) return false; left.splice(at, 1); return true })
}
export interface Forecast { left: number; perWeek: number; measured: boolean; finish?: string; needed?: number; onTime?: boolean }
/** When the course ends at this pace. The real pace of the last two weeks counts as soon as there is one. */
export function forecast(course: Course, s: State, study: Study, today = new Date()): Forecast {
  const left = roadmap(course, courseState(s)).lessonsLeft
  const from = dayKey(dayBefore(today, 13))
  const real = s.log.filter((e) => e.kind === 'lesson' && e.done && e.course === course.code && e.key !== 'comprehension' && e.day >= from).length
  const measured = real >= 4
  const planned = study.days.length * Math.max(1, Math.floor((study.minutes * 0.5) / LESSON))
  const perWeek = measured ? Math.max(1, Math.round(real / 2)) : planned
  if (!left) return { left, perWeek, measured }
  const finish = dayKey(dayBefore(today, -Math.ceil((left / perWeek) * 7)))
  if (!study.target) return { left, perWeek, measured, finish }
  const [y, m, d] = study.target.split('-').map(Number)
  const weeks = Math.max(1 / 7, (new Date(y, m - 1, d).getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / 604_800_000)
  return { left, perWeek, measured, finish, needed: Math.ceil(left / weeks), onTime: finish <= study.target }
}
