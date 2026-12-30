import { parseCourse } from '../core/parse'
import hindi from './hindi.txt?raw'
import type { Course, CourseCode, Item, Lesson, Unit } from '../core/types'
import { LETTER_UNITS } from './letters'
import pro from './pro.txt?raw'
import ielts from './ielts.txt?raw'
import toefl from './toefl.txt?raw'
import us from './us.txt?raw'
import uk from './uk.txt?raw'
import work from './work.txt?raw'

export const LEVELS: Record<string, string> = { A0: 'Letters and sounds', A1: 'First words', A2: 'Everyday English', B1: 'Independent', B2: 'Confident', C1: 'Pro' }

function addLessons(u: Unit) {
  const add = (kind: Lesson['kind'], title: string, items: Item[]) =>
    u.lessons.push({ id: `${u.id}.${kind === 'check' ? 'check' : u.lessons.length + 1}`, unitId: u.id, kind, title, items })
  const half = Math.ceil(u.words.length / 2)
  add('words', 'Words 1', u.words.slice(0, half))
  add('words', 'Words 2', u.words.slice(half))
  add('sentences', u.notes[0]?.title ?? 'Sentences', u.sentences)
  if (u.dialogue) add('dialogue', `Talk: ${u.dialogue.title}`, [])
  if (u.reading) add('reading', `Read: ${u.reading.title}`, [])
  add('use', 'Use it', [])
  add('check', 'Unit check', u.items)
}
/** `word = Hindi` and `! Note title = Hindi`, one per line. */
export const HINDI = new Map(hindi.split(/\r?\n/).filter((l) => l.includes(' = ')).map((l) => { const at = l.indexOf(' = '); return [l.slice(0, at).trim(), l.slice(at + 3).trim()] as const }))
function addHindi(units: Unit[]) {
  for (const u of units) if (['A0', 'A1', 'A2'].includes(u.section)) {
    for (const i of u.items) if (i.kind !== 'letter' && HINDI.has(i.s)) i.hi = HINDI.get(i.s)
    for (const n of u.notes) if (HINDI.has(`! ${n.title}`)) n.hi = HINDI.get(`! ${n.title}`)
  }
}
function exam(id: string, section: string, title: string, head: string, from: Unit[]): Unit {
  return {
    id, section, title, head, goal: `Show what you can do. You need 80%.`, items: [], words: [], sentences: [], notes: [],
    lessons: [{ id: `${id}.exam`, unitId: id, kind: 'exam', title: 'Start the test', items: from.flatMap((u) => u.items) }],
  }
}
function build(code: CourseCode, name: string, about: string, accent: Course['accent'], text: string): Course {
  const units = parseCourse(text, code)
  units.forEach(addLessons)
  if (code !== 'pro') return { code, name, about, accent, inOrder: false, units: [...units, exam('exam', 'Final', `${name} test`, 'Test', units)] }
  const all = [...LETTER_UNITS, ...units]
  addHindi(all)
  return {
    code, name, about, accent, inOrder: true,
    units: Object.keys(LEVELS).flatMap((lv) => { const part = all.filter((u) => u.section === lv); return [...part, exam(`exam${lv}`, lv, `${lv} level test`, lv, part)] }),
  }
}

export const COURSES: Record<CourseCode, Course> = {
  pro: build('pro', 'Scratch to Pro', 'From the letter A to advanced English, one level at a time.', 'en-IN', pro),
  ielts: build('ielts', 'IELTS', 'Words, question types and model answers for all four parts.', 'en-GB', ielts),
  toefl: build('toefl', 'TOEFL', 'Practice for the test format used since January 2026.', 'en-US', toefl),
  us: build('us', 'American English', 'The words, sounds and small talk of the United States.', 'en-US', us),
  uk: build('uk', 'British English', 'The words, sounds and small talk of the United Kingdom.', 'en-GB', uk),
  work: build('work', 'Business and profession', 'Emails, meetings, interviews and deals.', 'en-GB', work),
}
export const CODES = Object.keys(COURSES) as CourseCode[]

const cache = new Map<CourseCode, Map<string, Item>>()
export function allItems(code: CourseCode): Map<string, Item> {
  let m = cache.get(code)
  if (!m) cache.set(code, (m = new Map(COURSES[code].units.flatMap((u) => u.items).map((i) => [i.id, i]))))
  return m
}
