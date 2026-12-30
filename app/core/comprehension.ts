import text from '../content/paragraphs.txt?raw'
import { letterWord } from '../content/letters'
import { ex, sample, shuffle } from './exercises'
import { material } from './games'
import { dayKey, nextLesson, unitDone, type CourseState, type Entry } from './store'
import type { Course, Exercise, Item } from './types'

/* The dashboard's daily practice: three normal questions, words to write, then a paragraph to write. */
export const COMPREHENSION = 'comprehension'
export type PartId = 'questions' | 'words' | 'paragraph'
export const PARTS: { id: PartId; name: string }[] = [
  { id: 'questions', name: 'Three questions' },
  { id: 'words', name: 'Write the words' },
  { id: 'paragraph', name: 'Write the paragraph' },
]
/** The parts already finished today, in any round. */
export const partsToday = (log: Entry[], course: string, day = dayKey()): Set<string> =>
  new Set(log.filter((e) => e.day === day && e.course === course && e.key === COMPREHENSION).flatMap((e) => e.parts ?? []))

export interface Paragraph { title: string; text: string }
const count = (t: string) => t.split(/\s+/).length
/** Eight for each level, from the shortest to the longest. */
export const PARAGRAPHS: Record<string, Paragraph[]> = {}
for (const block of text.split(/^== /m).slice(1)) {
  const [level, ...lines] = block.split(/\r?\n/)
  PARAGRAPHS[level.trim()] = lines.filter((l) => l.includes(' = ')).map((l) => { const at = l.indexOf(' = '); return { title: l.slice(0, at).trim(), text: l.slice(at + 3).trim() } }).sort((a, b) => count(a.text) - count(b.text))
}
/** Where the other courses begin, and the level their second half moves to. */
const COURSE_LEVELS: Record<string, [string, string]> = { ielts: ['B2', 'C1'], toefl: ['B2', 'C1'], us: ['B1', 'B2'], uk: ['B1', 'B2'], work: ['B2', 'C1'] }
/** The learner's level, and how far through it they are, from 0 to 1. */
export function stage(course: Course, l: CourseState): { level: string; far: number } {
  const units = course.units.filter((u) => u.items.length)
  if (course.inOrder) {
    const level = nextLesson(l, course.units)?.unit.section
    if (!level) return { level: 'C1', far: 1 }
    const here = units.filter((u) => u.section === level)
    return { level, far: here.filter((u) => unitDone(l, u)).length / here.length }
  }
  const far = units.filter((u) => unitDone(l, u)).length / units.length
  return far < 0.5 ? { level: COURSE_LEVELS[course.code][0], far: far * 2 } : { level: COURSE_LEVELS[course.code][1], far: far * 2 - 1 }
}
/** Four paragraphs take turns, and longer ones join as the level fills up. */
export function paragraphFor(level: string, far: number, turn: number): Paragraph {
  const all = PARAGRAPHS[level]
  return all[Math.round(far * (all.length - 4)) + (turn % 4)]
}

function questions(course: Course, l: CourseState, audio: boolean): Exercise[] {
  const next = nextLesson(l, course.units)
  const unit = next?.unit ?? course.units[course.units.length - 2]
  const here = next?.lesson.items.length ? next.lesson.items : unit.items
  // New things first, in the order the lesson teaches them. Each is shown before it is asked.
  const fresh = here.filter((i) => !l.cards[i.id]).slice(0, 3)
  const three = [...fresh, ...sample(here.filter((i) => !fresh.includes(i)), 3 - fresh.length)]
  const ask = (i: Item, n: number) => i.kind === 'sentence' ? (n % 2 ? ex.recall(i, here) : ex.missing(i)) : n === 0 ? ex.read(i, here) : n === 1 || !audio ? ex.recall(i, here) : ex.listen(i, here)
  return [...fresh.map((item): Exercise => ({ kind: 'intro', item })), ...shuffle(three).map(ask)]
}
const WORDS = 5
function words(course: Course, l: CourseState, audio: boolean): Exercise[] {
  const next = nextLesson(l, course.units), unit = next?.unit
  let list: Item[]
  if (unit?.section === 'A0') {
    // Someone who is learning the letters writes the words from the letter cards.
    const letters = course.units.filter((u) => u.section === 'A0').flatMap((u) => u.items)
    const met = letters.filter((i) => l.cards[i.id])
    list = (met.length >= WORDS ? met : next!.lesson.items.length ? next!.lesson.items : letters).map(letterWord)
  } else {
    const met = material(course, l).words.filter((i) => l.cards[i.id])
    const own = met.filter((i) => i.unitId === unit?.id)
    const rest = met.length >= WORDS ? met : [...met, ...(unit?.words ?? [])]
    // Two or more from the unit in hand, the others from everything met so far.
    list = [...new Set([...sample(own, 2), ...sample(rest, rest.length), ...material(course, l).words])]
  }
  list = list.filter((i) => !/\d/.test(i.s) && i.s.split(' ').length < 4)
  return (unit?.section === 'A0' ? sample(list, WORDS) : shuffle(list.slice(0, WORDS))).map(audio ? ex.spell : ex.type)
}

/** A round that starts at one part and goes on to the last. */
export function comprehensionRound(course: Course, l: CourseState, log: Entry[], from: PartId, audio: boolean) {
  const { level, far } = stage(course, l)
  const turn = log.filter((e) => e.course === course.code && e.key === COMPREHENSION && e.parts?.includes('paragraph')).length
  const make: Record<PartId, () => Exercise[]> = {
    questions: () => questions(course, l, audio),
    words: () => words(course, l, audio),
    paragraph: () => { const p = paragraphFor(level, far, turn); return [{ kind: 'passage', skill: 'writing', title: p.title, text: p.text, level }] },
  }
  const steps: Exercise[] = [], parts: { id: string; name: string; until: number }[] = []
  for (const p of PARTS.slice(PARTS.findIndex((x) => x.id === from))) { steps.push(...make[p.id]()); parts.push({ ...p, until: steps.length }) }
  return { title: 'Dictation: listening and writing', game: COMPREHENSION, steps, parts }
}
