import { useSyncExternalStore } from 'react'
import { CODES, COURSES } from '../content'
import { desktop } from './device'
import { review, type Card } from './srs'
import type { Study } from './plan'
import type { Voiced } from './talk'
import type { Course, CourseCode, Item, Lesson, Skill, Unit } from './types'

export const PASS = 0.8
export const LESSON_PASS = 0.7

export interface CourseState {
  /** Best first-try score per lesson, 0 to 1. */
  best: Record<string, number>
  /** Units the placement test showed the learner already knows. */
  placed: string[]
  cards: Record<string, Card>
  skills: Partial<Record<Skill, { recent: number[] }>>
  mistakes: { id: string; at: number }[]
  /** Sentences the learner wrote, newest last. */
  mine: { word: string; text: string; at: number }[]
  /** Right answers and all answers per skill and day, for the detailed report. */
  daily: Record<string, Partial<Record<Skill, [number, number]>>>
}
/** One practice test from start to end. */
export interface Attempt { mock: string; at: number; day: string; seconds: number; parts: { name: string; title: string; right: number; total: number; ranOut?: boolean }[]; types: Record<string, [number, number]>; /** Questions left empty. */ blank: number }
/** One recorded answer in the speaking studio. The sound itself is never kept. */
export interface Talk { at: number; day: string; course: CourseCode; kind: 'topic' | 'role' | 'echo'; id: string; title: string; goal: number; voiced?: Voiced; /** The learner's own marks, 1 to 3. */ marks: number[] }
/** One lesson or one round of a game. Everything the dashboard says about time and games comes from these. */
export interface Entry {
  id: number
  day: string
  course: CourseCode
  kind: 'game' | 'lesson'
  /** The game id, or the lesson id. */
  key: string
  title: string
  right: number
  total: number
  seconds: number
  done: boolean
  /** The finished parts of a round that has several. */
  parts?: string[]
}
export type Accent = 'auto' | 'en-US' | 'en-GB' | 'en-IN' | 'en-AU'
export interface State {
  v: 1
  /** What the learner wrote on the notebook's cover. */
  name: string
  course?: CourseCode
  courses: Partial<Record<CourseCode, CourseState>>
  /** Questions answered per local day. */
  days: Record<string, number>
  points: number
  log: Entry[]
  /** Totals of games older than the log keeps, so all-time counts stay right. */
  past: GameTotal[]
  /** The last result of each practice test, kept for good. */
  tests: Record<string, { right: number; total: number }>
  attempts: Attempt[]
  talks: Talk[]
  /** The personal plan of each course. */
  study: Partial<Record<CourseCode, Study>>
  /** What was typed into the career toolkit. */
  kit: Record<string, Record<string, string>>
  /** Quests whose reward was collected, per day. */
  claimed: Record<string, string[]>
  /** The key of the paid plan. See core/licence.ts. */
  licence?: string
  /** How often limited features were used today. */
  used: { day: string; n: Record<string, number> }
  /** Diary pages by day. They belong to the person, not to a course. */
  diary: Record<string, string>
  settings: { accent: Accent; rate: number; textSize: number; goal: number; theme: 'system' | 'light' | 'dark'; effects: boolean; buzz: boolean; hindi: boolean; /** The dashboard's wallpaper. */ wall: string; /** Where the weather is shown for. Checked by `cityOf` before use. */ city: { name: string; area: string; lat: number; lon: number; f: boolean } | null; /** Which main look these settings have seen. */ look: number }
}
export const NAME_LENGTH = 40
const KEY = 'your-english-is-good'
/** The main look: the hello wallpaper with dark cards. Raise the number when the main look changes. */
const LOOK = 2
/** Settings still on the first look move to the main one, once. Anything the learner picked since stays. */
export function settled(b: State['settings'], s?: Partial<State['settings']>): State['settings'] {
  const x = { ...b, ...s, look: LOOK }
  if (s && s.look !== LOOK) {
    if (!s.wall || s.wall === 'work') x.wall = b.wall
    if (!s.theme || s.theme === 'system') x.theme = b.theme
  }
  return x
}
export const blank = (): State => ({ v: 1, name: '', courses: {}, days: {}, points: 0, log: [], past: [], tests: {}, attempts: [], talks: [], study: {}, kit: {}, claimed: {}, diary: {}, used: { day: '', n: {} }, settings: { accent: 'auto', rate: 0.9, textSize: 1, goal: 20, theme: 'dark', effects: true, buzz: true, hindi: true, wall: 'hello', city: null, look: LOOK } })
export const blankCourse = (): CourseState => ({ best: {}, placed: [], cards: {}, skills: {}, mistakes: [], mine: [], daily: {} })

export function isState(x: unknown): x is State {
  const s = x as State
  return !!s && s.v === 1 && !!s.courses && typeof s.courses === 'object' && !!s.days && typeof s.days === 'object' && !!s.settings && typeof s.settings === 'object' && Array.isArray(s.log)
}
/** Units are added to levels now and then. Someone who passed a level's test before keeps the level, and finds the new units open. */
export function catchUp(c: Course, l: CourseState): CourseState {
  if (!c.inOrder) return l
  const missing = c.units.filter((u) => u.lessons[0].kind === 'exam' && unitDone(l, u)).flatMap((x) => c.units.filter((u) => u.section === x.section && !unitDone(l, u))).map((u) => u.id)
  return missing.length ? { ...l, placed: [...l.placed, ...missing] } : l
}
function merge(s: State): State {
  const b = blank()
  const courses: State['courses'] = {}
  for (const k of CODES) if (s.courses[k]) courses[k] = catchUp(COURSES[k], { ...blankCourse(), ...s.courses[k] })
  return compact({
    ...b, ...s, courses,
    course: s.course && CODES.includes(s.course) ? s.course : undefined,
    name: typeof s.name === 'string' ? s.name.slice(0, NAME_LENGTH) : '',
    points: Number(s.points) || 0,
    claimed: s.claimed && typeof s.claimed === 'object' ? s.claimed : {},
    // Before results had their own place, they were read from the log.
    tests: { ...Object.fromEntries(s.log.filter((e) => e?.key?.startsWith('test:')).map((e) => [e.key.slice(5), { right: e.right, total: e.total }])), ...s.tests },
    past: Array.isArray(s.past) ? s.past : [],
    attempts: Array.isArray(s.attempts) ? s.attempts.filter((a) => a && Array.isArray(a.parts) && a.types) : [],
    talks: Array.isArray(s.talks) ? s.talks.filter((t) => t && Array.isArray(t.marks)) : [],
    study: Object.fromEntries(Object.entries(s.study ?? {}).filter(([k, x]) => CODES.includes(k as CourseCode) && x && Array.isArray(x.days) && x.days.length && x.minutes > 0)),
    kit: s.kit && typeof s.kit === 'object' ? s.kit : {},
    diary: Object.fromEntries(Object.entries(s.diary && typeof s.diary === 'object' ? s.diary : {}).filter(([k, t]) => /^\d{4}-\d\d-\d\d$/.test(k) && typeof t === 'string' && t.trim())),
    licence: typeof s.licence === 'string' ? s.licence : undefined,
    used: s.used && typeof s.used.day === 'string' && s.used.n && typeof s.used.n === 'object' ? s.used : b.used,
    log: s.log.filter((e) => e && CODES.includes(e.course) && typeof e.title === 'string'),
    settings: settled(b.settings, s.settings),
  })
}
/** Keep 45 days of detail and fold older rounds into totals, so saving stays quick on a phone after years of use. */
/** Two periods of 30 days, so the report can compare them. */
const KEEP = 62
export function compact(s: State, today = new Date()): State {
  const edge = dayKey(dayBefore(today, KEEP))
  const old = s.log.filter((e) => e.day < edge)
  return old.length ? { ...s, past: gameTotals(old, s.past), log: s.log.filter((e) => e.day >= edge) } : s
}
function parse(text: string | null): State | undefined {
  try { const s: unknown = JSON.parse(text ?? 'null'); return isState(s) ? merge(s) : undefined } catch { return undefined }
}
const readLocal = () => { try { return localStorage.getItem(KEY) } catch { return null } }

let state = blank()
let saveFailed = false
let timer: ReturnType<typeof setTimeout> | undefined
const subs = new Set<() => void>()
const tell = () => subs.forEach((f) => f())

/** Write now. Called shortly after each change, and at once when the app is hidden or closed. */
export function save() {
  clearTimeout(timer)
  timer = undefined
  const text = JSON.stringify(state)
  try { localStorage.setItem(KEY, text); saveFailed = false } catch { saveFailed = true }
  desktop?.keep(text)
}
export function set(fn: (s: State) => State) {
  state = fn(state)
  timer ??= setTimeout(save, 300)
  tell()
}
/** Load saved progress. The desktop app has a second copy in a file, in case the first is ever lost. */
export function boot() {
  state = parse(readLocal()) ?? parse(desktop?.kept() ?? null) ?? blank()
  const flush = () => { if (timer) save() }
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush() })
  // A second open tab must not overwrite this one's progress with stale data.
  window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { state = parse(readLocal()) ?? blank(); clearTimeout(timer); timer = undefined; tell() } })
}
export const get = () => state
export const watch = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const didSaveFail = () => saveFailed
export function useStore(): State { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => state) }

export const courseState = (s: State): CourseState => (s.course && s.courses[s.course]) || blankCourse()
function patch(fn: (l: CourseState) => CourseState) {
  set((s) => (s.course ? { ...s, courses: { ...s.courses, [s.course]: fn(courseState(s)) } } : s))
}
export const setCourse = (course: CourseCode) => set((s) => ({ ...s, course, courses: { ...s.courses, [course]: s.courses[course] ?? blankCourse() } }))
export const setName = (name: string) => set((s) => ({ ...s, name: name.slice(0, NAME_LENGTH) }))
export const setSettings = (p: Partial<State['settings']>) => set((s) => ({ ...s, settings: { ...s.settings, ...p } }))
export const DIARY_LENGTH = 6000
export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length
/** An empty page is no page. */
export const setDiary = (day: string, text: string) => set((s) => { const { [day]: _, ...rest } = s.diary; return { ...s, diary: text.trim() ? { ...rest, [day]: text.slice(0, DIARY_LENGTH) } : rest } })
/** Puts two diaries together without losing a word: a day written in both keeps both texts. */
export function joinDiaries(a: State['diary'], b: State['diary']): State['diary'] {
  const out = { ...a }
  for (const [k, t] of Object.entries(b)) out[k] = !out[k] || t.includes(out[k].trim()) ? t : out[k].includes(t.trim()) ? out[k] : `${out[k].trimEnd()}\n\n${t}`
  return out
}
/** Taking the level test again can open more, but never closes what is open. */
export const setPlaced = (ids: string[]) => patch((l) => ({ ...l, placed: [...new Set([...l.placed, ...ids])] }))
export const keepTest = (id: string, right: number, total: number) => set((s) => ({ ...s, tests: { ...s.tests, [id]: { right, total } } }))
export const keepAttempt = (a: Attempt) => set((s) => ({ ...s, attempts: [...s.attempts, a].slice(-80) }))
export const keepTalk = (t: Talk) => set((s) => ({ ...s, talks: [...s.talks, t].slice(-200) }))
export const setStudy = (course: CourseCode, x?: Study) => set((s) => { const { [course]: _, ...rest } = s.study; return { ...s, study: x ? { ...rest, [course]: x } : rest } })
export const setKit = (id: string, field: string, text: string) => set((s) => ({ ...s, kit: { ...s.kit, [id]: { ...s.kit[id], [field]: text.slice(0, 600) } } }))
/** Forget everything, unfinished writing from practice tests included. The diary goes only when asked, and a bought plan stays. */
export function eraseAll(diaryToo = false) {
  set((s) => ({ ...blank(), diary: diaryToo ? {} : s.diary, licence: s.licence, used: s.used }))
  save()
  try { for (const k of Object.keys(localStorage)) if (k.startsWith(`${KEY}:`)) localStorage.removeItem(k) } catch { /* nothing was stored */ }
}
/** Load a backup. Diary pages written since the backup stay, and so does the plan on this device. */
export const replaceState = (next: State) => { set((s) => { const m = merge(next); return { ...m, diary: joinDiaries(m.diary, s.diary), licence: s.licence ?? m.licence, used: s.used } }); save() }

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const dayBefore = (d = new Date(), n = 1) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n)

/** Record one graded answer: points, skill accuracy, revision schedule, mistakes and today's count. */
export function record(skill: Skill, items: Item[], correct: boolean, now = Date.now()) {
  const day = dayKey(new Date(now))
  set((s) => {
    const next = { ...s, points: s.points + (correct ? 10 : 2), days: { ...s.days, [day]: (s.days[day] ?? 0) + 1 } }
    if (!s.course) return next
    const l = courseState(s)
    const cards = { ...l.cards }
    for (const i of items) cards[i.id] = review(cards[i.id], correct, now)
    const ids = new Set(items.map((i) => i.id))
    // A right answer clears a mistake; a wrong one puts it at the end of the list.
    const mistakes = l.mistakes.filter((m) => !ids.has(m.id))
    if (!correct) mistakes.push(...items.map((i) => ({ id: i.id, at: now })))
    const skills = { ...l.skills, [skill]: { recent: [...(l.skills[skill]?.recent ?? []), Number(correct)].slice(-30) } }
    const old = l.daily[day]?.[skill] ?? [0, 0]
    const keep = dayKey(dayBefore(new Date(now), 90))
    const daily = { ...Object.fromEntries(Object.entries(l.daily).filter(([d]) => d >= keep)), [day]: { ...l.daily[day], [skill]: [old[0] + Number(correct), old[1] + 1] as [number, number] } }
    return { ...next, courses: { ...s.courses, [s.course]: { ...l, cards, skills, daily, mistakes: mistakes.slice(-60) } } }
  })
}
/** Add or update one session in the log. */
export function logSession(e: Entry) {
  set((s) => {
    const at = s.log.findIndex((x) => x.id === e.id)
    return { ...s, log: at < 0 ? [...s.log, e] : s.log.map((x, i) => (i === at ? e : x)) }
  })
}
/** Keep a sentence the learner wrote. The latest 100 stay. */
export const keepSentence = (word: string, text: string) => patch((l) => ({ ...l, mine: [...l.mine.filter((m) => m.text !== text), { word, text, at: Date.now() }].slice(-100) }))
export const dropSentence = (at: number) => patch((l) => ({ ...l, mine: l.mine.filter((m) => m.at !== at) }))
export function finishLesson(lesson: Lesson, score: number) {
  patch((l) => ({ ...l, best: { ...l.best, [lesson.id]: Math.max(l.best[lesson.id] ?? 0, score) } }))
}

export interface Quest { id: string; title: string; have: number; need: number; reward: number; claimed: boolean }
/** Three small goals that start again every day. */
export function quests(s: State, day = dayKey()): Quest[] {
  const today = s.log.filter((e) => e.day === day && e.done)
  const claimed = s.claimed[day] ?? []
  const make = (id: string, title: string, have: number, need: number, reward: number): Quest => ({ id, title, have: Math.min(have, need), need, reward, claimed: claimed.includes(id) })
  return [
    make('answers', `Answer ${s.settings.goal} questions`, s.days[day] ?? 0, s.settings.goal, 20),
    make('lesson', 'Finish a lesson', today.filter((e) => e.kind === 'lesson').length, 1, 30),
    make('games', 'Play 3 rounds of any game', today.filter((e) => e.kind === 'game').length, 3, 20),
  ]
}
export function claim(id: string, day = dayKey()) {
  set((s) => {
    const q = quests(s, day).find((x) => x.id === id)
    return !q || q.claimed || q.have < q.need ? s : { ...s, points: s.points + q.reward, claimed: { [day]: [...(s.claimed[day] ?? []), id] } }
  })
}

// What the dashboard shows.
/** Level 2 needs 100 points, level 3 needs 300, level 4 needs 600: each level is 100 longer than the last. */
export function levelOf(points: number): { level: number; into: number; need: number } {
  let level = 1, from = 0
  while (points >= from + level * 100) { from += level * 100; level++ }
  return { level, into: points - from, need: level * 100 }
}
export function streak(days: Record<string, number>, today = new Date()): number {
  // Today still counts as open, so an unfinished day does not break the run.
  let back = days[dayKey(today)] ? 0 : 1
  let n = 0
  while (days[dayKey(dayBefore(today, back))]) { n++; back++ }
  return n
}
export interface GameTotal { key: string; title: string; rounds: number; seconds: number; right: number; total: number }
export function gameTotals(log: Entry[], past: GameTotal[] = []): GameTotal[] {
  const m = new Map(past.map((g) => [g.key, { ...g }]))
  for (const e of log) {
    if (e.kind !== 'game') continue
    const g = m.get(e.key) ?? { key: e.key, title: e.title, rounds: 0, seconds: 0, right: 0, total: 0 }
    g.rounds++; g.seconds += e.seconds; g.right += e.right; g.total += e.total; g.title = e.title
    m.set(e.key, g)
  }
  return [...m.values()].sort((a, b) => b.rounds - a.rounds || b.seconds - a.seconds)
}
/** A day's work, with repeated rounds of the same thing joined. */
export function dayTotals(log: Entry[], day: string): (GameTotal & { kind: Entry['kind']; course: CourseCode })[] {
  const m = new Map<string, GameTotal & { kind: Entry['kind']; course: CourseCode }>()
  for (const e of log) {
    if (e.day !== day) continue
    const k = `${e.course}/${e.kind}/${e.key}`
    const g = m.get(k) ?? { key: k, title: e.title, kind: e.kind, course: e.course, rounds: 0, seconds: 0, right: 0, total: 0 }
    g.rounds++; g.seconds += e.seconds; g.right += e.right; g.total += e.total
    m.set(k, g)
  }
  return [...m.values()].sort((a, b) => b.seconds - a.seconds)
}
/** The basic report: the last seven days in all courses. */
export function weekReport(s: State, today = new Date()) {
  const days = Array.from({ length: 7 }, (_, i) => dayBefore(today, 6 - i)).map((date) => ({ date, answers: s.days[dayKey(date)] ?? 0 }))
  const from = dayKey(days[0].date), log = s.log.filter((e) => e.day >= from && e.day <= dayKey(today))
  return {
    days, active: days.filter((d) => d.answers).length, answers: days.reduce((n, d) => n + d.answers, 0), seconds: log.reduce((n, e) => n + e.seconds, 0),
    lessons: log.filter((e) => e.kind === 'lesson' && e.done).length, games: log.filter((e) => e.kind === 'game' && e.done).length,
  }
}
export const minutes = (sec: number) => (sec < 60 ? 'under a minute' : sec < 5400 ? `${Math.round(sec / 60)} min` : `${(sec / 3600).toFixed(1)} hours`)

// What is open and what comes next.
export const lessonDone = (l: CourseState, x: Lesson) => (l.best[x.id] ?? 0) >= (x.kind === 'check' || x.kind === 'exam' ? PASS : LESSON_PASS)
export const unitDone = (l: CourseState, u: Unit) => l.placed.includes(u.id) || lessonDone(l, u.lessons[u.lessons.length - 1])
export const unitOpen = (l: CourseState, c: Course, i: number) => !c.inOrder || i === 0 || unitDone(l, c.units[i - 1]) || unitDone(l, c.units[i])
export function nextLesson(l: CourseState, units: Unit[]): { unit: Unit; lesson: Lesson } | undefined {
  const unit = units.find((u) => !unitDone(l, u))
  return unit && { unit, lesson: unit.lessons.find((x) => !lessonDone(l, x)) ?? unit.lessons[unit.lessons.length - 1] }
}
/** How well something is known: seen a few times, coming back after days, or held for three weeks. */
export type Hold = 'new' | 'learning' | 'known'
export const holdOf = (c?: { ivl: number }): Hold => (!c ? 'new' : c.ivl >= 21 ? 'known' : 'learning')
export const SKILLS: Skill[] = ['vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing']
/** First-try accuracy in the last 30 answers. Fewer than 5 say too little. */
export function skillScores(l: CourseState): { skill: Skill; score?: number; answers: number }[] {
  return SKILLS.map((skill) => { const r = l.skills[skill]?.recent ?? []; return { skill, answers: r.length, ...(r.length >= 5 && { score: r.reduce((a, b) => a + b, 0) / r.length }) } })
}
export const dueIds = (l: CourseState, now = Date.now()) =>
  Object.entries(l.cards).filter(([, c]) => c.due <= now).sort((a, b) => a[1].due - b[1].due).map(([id]) => id)
/** Where the learner stands in a course: a level such as A2, or units finished. */
export const courseStage = (l: CourseState, c: Course) => {
  const next = nextLesson(l, c.units)?.unit
  return !next ? 'Finished' : c.inOrder ? next.section : `${c.units.filter((u) => unitDone(l, u)).length} of ${c.units.length} units`
}
