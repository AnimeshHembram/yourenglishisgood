import { allItems } from '../content'
import { canBuild, canDictate, canScramble, dialogueSteps, ex, mixed, readingSteps, sample, skillSteps } from './exercises'
import { dueIds, unitOpen, type CourseState } from './store'
import type { Course, Exercise, Item, Skill, Unit } from './types'

/** What to play with: things already met, topped up from open units while that is too little. */
export function pool(course: Course, l: CourseState): Item[] {
  const all = allItems(course.code)
  const met = Object.keys(l.cards).map((id) => all.get(id)).filter((x): x is Item => !!x)
  const enough = met.filter((i) => i.kind === 'word').length >= 12 && met.filter((i) => i.kind === 'sentence').length >= 8
  const open = course.units.filter((_, i) => unitOpen(l, course, i)).flatMap((u) => u.items)
  return enough ? met : [...new Set([...met, ...open])]
}

/** Everything to practise with. While a beginner has only met letters, the first words of the course are borrowed. */
export function material(course: Course, l: CourseState): { items: Item[]; words: Item[]; sentences: Item[]; letters: Item[] } {
  const items = pool(course, l)
  const own = (kind: Item['kind']) => { const x = items.filter((i) => i.kind === kind); return x.length >= 5 ? x : course.units.filter((u) => u.items.some((i) => i.kind === kind)).slice(0, 2).flatMap((u) => u.items).filter((i) => i.kind === kind) }
  return { items, words: own('word'), sentences: own('sentence'), letters: course.inOrder ? own('letter') : [] }
}
export const SKILL_NAMES: Record<Skill, string> = { vocabulary: 'Vocabulary', grammar: 'Grammar', listening: 'Listening', speaking: 'Speaking', reading: 'Reading', writing: 'Writing' }
/** A practice round for one skill. */
export function skillRound(course: Course, l: CourseState, skill: Skill, sound: boolean) {
  const { items, words, sentences } = material(course, l)
  const all = [...new Set([...(skill === 'reading' || skill === 'listening' ? items : []), ...words, ...sentences])]
  return { title: `${SKILL_NAMES[skill]} practice`, game: `skill:${skill}`, steps: skillSteps(course, skill, all, course.units.filter((_, i) => unitOpen(l, course, i)), sound) }
}
/** What is due today, oldest first, a comfortable number at a time. */
export const REVIEW_SIZE = 15
export function dueItems(course: Course, l: CourseState, now = Date.now()): Item[] {
  const all = allItems(course.code)
  return dueIds(l, now).map((id) => all.get(id)).filter((x): x is Item => !!x)
}
export function reviewRound(course: Course, due: Item[], sound: boolean) {
  return { title: 'Revision', game: 'revision', steps: mixed(due.slice(0, REVIEW_SIZE), Math.min(REVIEW_SIZE, due.length), sound, [...allItems(course.code).values()]) }
}

type Game = { id: string; title: string; about: string; blocked?: string | false; steps: () => Exercise[]; clock?: number; /** Where a conversation or a text comes from. */ unit?: Unit }
export function games(course: Course, l: CourseState, sound: boolean): [string, Game[]][] {
  const all = allItems(course.code)
  const { items, words, sentences, letters } = material(course, l)
  const due = dueItems(course, l)
  const wrong = l.mistakes.map((m) => all.get(m.id)).filter((x): x is Item => !!x)
  const every = [...all.values()]
  const noSound = !sound && 'Needs an English voice on this device'
  const scenes = course.units.filter((_, i) => unitOpen(l, course, i))
  const list: [string, Game[]][] = [
    ['Remember', [
      { id: 'revision', title: 'Revision', about: `${due.length} ready to review`, blocked: !due.length && 'Nothing due right now', steps: () => reviewRound(course, due, sound).steps },
      { id: 'mistakes', title: 'Mistakes', about: `${wrong.length} to fix`, blocked: !wrong.length && 'No mistakes to fix', steps: () => mixed(sample(wrong, 12), Math.min(12, wrong.length), sound, every) },
      { id: 'flashcards', title: 'Flashcards', about: 'See it, recall it, check yourself', steps: () => sample(items, 12).map(ex.flash) },
      { id: 'mix', title: 'Quick mix', about: 'Ten questions across skills', steps: () => mixed(items, 10, sound) },
    ]],
    ['Words', [
      { id: 'match', title: 'Match the words', about: 'Pair each word with its meaning', steps: () => [0, 1, 2].map(() => ex.match(sample(words, 12))) },
      { id: 'scramble', title: 'Word scramble', about: 'Put the letters back in order', steps: () => sample(words.filter(canScramble), 8).map(ex.scramble) },
      { id: 'speed', title: 'Speed round', about: 'How many in 60 seconds? The clock stops while you read a correction', clock: 60, steps: () => Array.from({ length: 3 }, () => sample(words, 30)).flat().map((w, k) => (k % 2 ? ex.read(w, words) : ex.recall(w, words))) },
    ]],
    ['Sentences', [
      { id: 'builder', title: 'Sentence builder', about: 'Put the words in order', steps: () => sample(sentences.filter(canBuild), 8).map(ex.build) },
      { id: 'missing', title: 'Missing word', about: 'Complete the sentence', steps: () => sample(sentences, 10).map(ex.missing) },
    ]],
    ['Listening and speaking', [
      { id: 'listen', title: 'Listen and identify', about: 'Hear it, choose what it was', blocked: noSound, steps: () => sample(items, 10).map((i) => ex.listen(i, items)) },
      { id: 'dictation', title: 'Dictation', about: 'Hear a sentence and type all of it', blocked: noSound, steps: () => sample(sentences.filter(canDictate), 6).map(ex.dictation) },
      { id: 'say', title: 'Say it aloud', about: 'Record yourself and compare', steps: () => sample([...sentences, ...words], 6).map(ex.speak) },
    ]],
    ['Writing', [
      ...(letters.length ? [{ id: 'trace', title: 'Trace letters', about: 'Draw over the outline', steps: () => sample(letters, 6).map(ex.trace) }] : []),
      { id: 'spelling', title: 'Spelling', about: sound ? 'Hear a word and type it' : 'See the meaning and type the word', steps: () => sample(words, 8).map(sound ? ex.spell : ex.type) },
      { id: 'write', title: 'Write a sentence', about: 'Your own sentences, kept in your notebook', steps: () => sample(words, 4).map((w) => ex.write(w, course)) },
    ]],
    ['Conversations', scenes.filter((u) => u.dialogue).map((u) => ({ id: 'conversation', title: u.dialogue!.title, about: 'Choose what you would say', steps: () => dialogueSteps(u), unit: u }))],
    ['Reading', scenes.filter((u) => u.reading).map((u) => ({ id: 'reading', title: u.reading!.title, about: 'Read a short text and answer', steps: () => readingSteps(u), unit: u }))],
  ]
  return list.filter(([, g]) => g.length)
}
