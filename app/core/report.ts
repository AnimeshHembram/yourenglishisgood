import { MOCKS } from '../content/mocks'
import { COMPREHENSION } from './comprehension'
import { SKILL_NAMES } from './games'
import { isHard, known } from './revision'
import { courseState, dayBefore, dayKey, holdOf, SKILLS, streak, type Attempt, type Entry, type State } from './store'
import type { Course, Skill } from './types'

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
/** What an entry counts as when the time is split up. */
export const areaOf = (e: Entry) => e.key === COMPREHENSION ? 'Dictation' : e.key.startsWith('test:') ? 'Practice tests' : e.key.startsWith('talk:') ? 'Speaking' : e.key === 'revision' || e.key === 'smart' || e.key === 'mistakes' ? 'Revision' : e.kind === 'lesson' ? 'Lessons' : 'Games and practice'
export interface Period { answers: number; active: number; seconds: number; lessons: number; rounds: number; score?: number }
function period(s: State, course: Course, from: string, to: string): Period {
  const log = s.log.filter((e) => e.course === course.code && e.day >= from && e.day <= to)
  const daily = Object.entries(courseState(s).daily).filter(([d]) => d >= from && d <= to).map(([, x]) => Object.values(x))
  const all = daily.flat(), total = sum(all.map((x) => x[1]))
  return {
    answers: total, active: daily.filter((x) => x.length).length, seconds: sum(log.map((e) => e.seconds)),
    lessons: log.filter((e) => e.kind === 'lesson' && e.done).length, rounds: log.filter((e) => e.kind === 'game' && e.done).length,
    ...(total >= 10 && { score: sum(all.map((x) => x[0])) / total }),
  }
}
export interface SkillTrend { skill: Skill; now?: number; before?: number; answers: number }
export function report(s: State, course: Course, days: number, today = new Date()) {
  const l = courseState(s), key = (n: number) => dayKey(dayBefore(today, n))
  const [from, to, prevFrom, prevTo] = [key(days - 1), key(0), key(days * 2 - 1), key(days)]
  const rate = (skill: Skill, a: string, b: string) => { const x = Object.entries(l.daily).filter(([d]) => d >= a && d <= b).map(([, v]) => v[skill]).filter((v): v is [number, number] => !!v); const n = sum(x.map((v) => v[1])); return { n, score: n >= 5 ? sum(x.map((v) => v[0])) / n : undefined } }
  const skills = SKILLS.map((skill): SkillTrend => { const a = rate(skill, from, to), b = rate(skill, prevFrom, prevTo); return { skill, answers: a.n, now: a.score, before: b.score } })
  const areas = new Map<string, number>()
  for (const e of s.log) if (e.course === course.code && e.day >= from && e.day <= to) areas.set(areaOf(e), (areas.get(areaOf(e)) ?? 0) + e.seconds)
  const cards = known(course, l), hold = { known: 0, learning: 0, new: 0 }
  for (const k of cards) hold[holdOf(k.card)]++
  const now = period(s, course, from, to), before = period(s, course, prevFrom, prevTo)
  return {
    now, before, skills, areas: [...areas].sort((a, b) => b[1] - a[1]), hold,
    hard: cards.filter((k) => isHard(k.card)).sort((a, b) => b.card.lapses - a.card.lapses || a.card.ease - b.card.ease).slice(0, 8),
    calendar: Array.from({ length: 84 }, (_, i) => { const date = dayBefore(today, 83 - i); return { date, answers: s.days[dayKey(date)] ?? 0 } }),
    insights: insights(s, l.daily, skills, now, before, cards.filter((k) => k.card.due <= today.getTime()).length, today),
  }
}
const pct = (n: number) => `${Math.round(n * 100)}%`
/** Short findings from plain rules. Each one can be checked against the numbers on the page. */
function insights(s: State, daily: Record<string, Partial<Record<Skill, [number, number]>>>, skills: SkillTrend[], now: Period, before: Period, due: number, today: Date): string[] {
  const out: string[] = []
  const moved = skills.filter((x) => x.now !== undefined && x.before !== undefined).map((x) => ({ ...x, by: x.now! - x.before! }))
  const up = [...moved].sort((a, b) => b.by - a.by)[0], down = [...moved].sort((a, b) => a.by - b.by)[0]
  if (up && up.by >= 0.05) out.push(`${SKILL_NAMES[up.skill]} went up from ${pct(up.before!)} to ${pct(up.now!)}.`)
  if (down && down.by <= -0.05) out.push(`${SKILL_NAMES[down.skill]} went down from ${pct(down.before!)} to ${pct(down.now!)}. A practice round will help.`)
  const scored = skills.filter((x) => x.now !== undefined).sort((a, b) => a.now! - b.now!)
  if (scored.length > 1 && scored[0].now! < 0.85 && scored[0].skill !== down?.skill) out.push(`${SKILL_NAMES[scored[0].skill]} is your lowest skill at ${pct(scored[0].now!)}.`)
  const quiet = skills.filter((x) => x.answers < 5)
  if (now.answers >= 30 && quiet.length && quiet.length < 4) out.push(`You hardly practised ${quiet.map((x) => SKILL_NAMES[x.skill].toLowerCase()).join(' and ').replace(/ and (?=.* and )/g, ', ')}.`)
  if (before.seconds >= 600 && Math.abs(now.seconds - before.seconds) / before.seconds >= 0.2) out.push(now.seconds > before.seconds ? 'You studied longer than in the period before.' : 'You studied less than in the period before. A short round every day keeps words alive.')
  const week = Array.from({ length: 7 }, () => 0)
  for (const [d, v] of Object.entries(daily)) { const [y, m, n] = d.split('-').map(Number); week[new Date(y, m - 1, n).getDay()] += sum(Object.values(v).map((x) => x[1])) }
  const best = week.indexOf(Math.max(...week))
  if (Object.keys(daily).length >= 10) out.push(`You answer most on ${new Date(2026, 1, 1 + best).toLocaleDateString('en', { weekday: 'long' })}s.`)
  if (due >= 20) out.push(`${due} things are waiting for review. Two short rounds a day will clear them.`)
  const run = streak(s.days, today)
  if (run >= 3) out.push(`Your streak is ${run} days.`)
  return out.slice(0, 5)
}

export const TYPES: Record<string, string> = { options: 'Choosing an answer', truefalse: 'True, False or Not Given', typed: 'Writing a word or number', build: 'Putting words in order' }
/** What practice tests say when they are looked at together. */
export function testReport(attempts: Attempt[], course: Course) {
  const mine = attempts.filter((a) => MOCKS.some((m) => m.id === a.mock && m.course === course.code))
  const add = (into: Map<string, [number, number]>, k: string, r: number, t: number) => { const x = into.get(k) ?? [0, 0]; into.set(k, [x[0] + r, x[1] + t]) }
  const parts = new Map<string, [number, number]>(), types = new Map<string, [number, number]>()
  for (const a of mine) { for (const p of a.parts) if (p.total) add(parts, p.name, p.right, p.total); for (const [k, [r, t]] of Object.entries(a.types)) add(types, k, r, t) }
  const rows = (m: Map<string, [number, number]>) => [...m].map(([name, [right, total]]) => ({ name, right, total, score: right / total })).sort((a, b) => a.score - b.score)
  const tests = MOCKS.filter((m) => m.course === course.code).map((m) => {
    const runs = mine.filter((a) => a.mock === m.id).sort((a, b) => a.at - b.at)
    return { id: m.id, title: m.title, runs: runs.map((a) => ({ ...a, right: sum(a.parts.map((p) => p.right)), total: sum(a.parts.map((p) => p.total)) })) }
  }).filter((t) => t.runs.length)
  return { count: mine.length, parts: rows(parts), types: rows(types).map((x) => ({ ...x, name: TYPES[x.name] ?? x.name })), tests, blank: sum(mine.map((a) => a.blank)), late: sum(mine.map((a) => a.parts.filter((p) => p.ranOut).length)) }
}
