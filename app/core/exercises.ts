import { checkOrder, pieces, tokens, usesWord } from './check'
import type { Course, Exercise, Item, Lesson, Skill, Unit } from './types'

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
export const sample = <T,>(list: readonly T[], n: number) => shuffle(list).slice(0, n)
/** Shuffle, but never hand back a solved order. */
function scrambled(parts: string[], solved: (p: string[]) => boolean): string[] {
  for (let i = 0; i < 20; i++) { const s = shuffle(parts); if (!solved(s)) return s }
  return [...parts].reverse()
}

type Side = 'meaning' | 'english'
/** The picture alone, for letters: showing its word would give the answer away. */
const picture = (i: Item) => i.en.split(' ')[0]
const word = (i: Item) => i.en.slice(i.en.indexOf(' ') + 1)
const show = (i: Item, side: Side) => (side === 'english' ? i.s : i.kind === 'letter' ? picture(i) : i.en)

function others(item: Item, pool: Item[], side: Side, n = 3): Item[] {
  const seen = new Set([show(item, side)])
  const out: Item[] = []
  // Prefer the same unit, because easy wrong answers teach little.
  const same = shuffle(pool.filter((p) => p.kind === item.kind)).sort((a, b) => Number(b.unitId === item.unitId) - Number(a.unitId === item.unitId))
  for (const p of same) {
    if (p.id === item.id || seen.has(show(p, side))) continue
    seen.add(show(p, side))
    out.push(p)
    if (out.length === n) break
  }
  return out
}
function choice(item: Item, pool: Item[], from: Side | 'listen', to: Side, skill: Skill, ask: string): Exercise {
  const opts = shuffle([item, ...others(item, pool, to)])
  const letter = item.kind === 'letter'
  return {
    kind: 'choice', skill, ask, item,
    ...(from === 'listen' ? { listen: letter ? word(item) : item.s } : { prompt: show(item, from), english: from === 'english' }),
    options: opts.map((o) => ({ label: show(o, to), english: to === 'english', ...(letter && to === 'meaning' && { name: word(o) }) })),
    answer: opts.indexOf(item),
    why: letter ? `${item.s} is for ${word(item)}.` : `"${item.s}": ${item.en}.`,
  }
}
export const ex = {
  read: (i: Item, pool: Item[]) => choice(i, pool, 'english', 'meaning', 'reading',
    i.kind === 'letter' ? (i.unitId === 'teams' ? 'Which picture has these letters in its name?' : 'Which picture starts with this letter?') : i.kind === 'word' ? 'What does this mean?' : 'When would you say this?'),
  recall: (i: Item, pool: Item[]) => choice(i, pool, 'meaning', 'english', i.kind === 'letter' ? 'reading' : 'vocabulary',
    i.kind === 'letter' ? (i.unitId === 'teams' ? 'Which letters are in the name of this?' : 'Which letter does its name start with?') : i.kind === 'word' ? 'Which word is it?' : 'What would you say?'),
  listen: (i: Item, pool: Item[]) => choice(i, pool, 'listen', i.kind === 'letter' ? 'english' : 'meaning', 'listening',
    i.kind === 'letter' ? (i.unitId === 'teams' ? 'Listen. Which letters are in this word?' : 'Listen. Which letter does it start with?') : 'Listen. What does it mean?'),
  match: (items: Item[]): Exercise => ({ kind: 'match', skill: 'vocabulary', items: distinct(items).slice(0, 5) }),
  build: (i: Item): Exercise => ({ kind: 'build', skill: 'grammar', item: i, tiles: scrambled(tokens(i.s), (p) => checkOrder(p, i)) }),
  type: (i: Item): Exercise => ({ kind: 'type', skill: 'writing', item: i }),
  spell: (i: Item): Exercise => ({ kind: 'type', skill: 'writing', item: i, listen: true }),
  scramble: (i: Item): Exercise => ({ kind: 'scramble', skill: 'writing', item: i, tiles: scrambled(pieces(i.s), (p) => p.join('') === i.s) }),
  dictation: (i: Item): Exercise => ({ kind: 'dictation', skill: 'listening', item: i }),
  /** Beginners write shorter sentences. */
  write: (i: Item, course: Course): Exercise => {
    const unit = course.units.find((u) => u.id === i.unitId)
    const example = [...(unit?.sentences ?? []), ...course.units.flatMap((u) => u.sentences)].find((x) => usesWord(x.s, i.s))
    return { kind: 'write', skill: 'writing', item: i, least: unit?.section === 'A1' ? 3 : 5, ...(example && { example: example.s }) }
  },
  trace: (i: Item): Exercise => ({ kind: 'trace', item: i }),
  speak: (i: Item): Exercise => ({ kind: 'speak', text: i.s, cue: i.en, say: i.say }),
  flash: (i: Item): Exercise => ({ kind: 'flash', item: i }),
  missing: (i: Item): Exercise => {
    const { before, after, options } = i.gap!
    const opts = shuffle(options)
    return {
      kind: 'choice', skill: 'grammar', ask: 'Complete the sentence', item: i, prompt: `${before}____${after}`, english: true,
      options: opts.map((label) => ({ label, english: true })), answer: opts.indexOf(options[0]), why: `${i.s}.`.replace('?.', '?'),
    }
  },
}
function distinct(items: Item[]): Item[] {
  const seen = new Set<string>()
  return shuffle(items).filter((i) => !seen.has(i.en) && !seen.has(i.s) && seen.add(i.en) && seen.add(i.s))
}
export const canScramble = (i: Item) => i.kind === 'word' && /^[a-z]{4,}$/i.test(i.s)
/** Short enough to hold in the head, and with no figures, which can be typed in two ways. */
export const canDictate = (i: Item) => i.kind === 'sentence' && !/\d/.test(i.s) && i.s.split(' ').length <= 12
export const canBuild = (i: Item) => { const n = tokens(i.s).length; return i.kind === 'sentence' && n >= 4 && n <= 12 }

export function dialogueSteps(unit: Unit): Exercise[] {
  const lines = unit.dialogue?.lines ?? []
  return lines.flatMap((l, k): Exercise[] => {
    if (!l.me) return []
    const opts = shuffle([l.text, ...l.wrong!])
    return [{
      kind: 'choice', skill: 'speaking', ask: `Your turn. ${l.cue}`, talk: lines.slice(0, k),
      options: opts.map((label) => ({ label, english: true })), answer: opts.indexOf(l.text), why: `Say: "${l.text}"`,
    }]
  })
}
export function readingSteps(unit: Unit): Exercise[] {
  const r = unit.reading
  return !r ? [] : r.questions.map((q): Exercise => {
    // True, False, Not Given always stay in the order used in the exam.
    const opts = q.options.includes('Not Given') ? ['True', 'False', 'Not Given'] : shuffle(q.options)
    return { kind: 'choice', skill: 'reading', ask: q.q, passage: r.lines, options: opts.map((label) => ({ label, english: false })), answer: opts.indexOf(q.options[0]), why: `The answer is: ${q.options[0]}.` }
  })
}

/** Build the steps of a lesson. `audio` is false when nothing can be played, so no question depends on sound. */
export function lessonSteps(course: Course, lesson: Lesson, audio: boolean): Exercise[] {
  const unit = course.units.find((u) => u.id === lesson.unitId)!
  const pool = unit.items.length ? unit.items : lesson.items
  const steps: Exercise[] = []
  switch (lesson.kind) {
    case 'letters': {
      if (unit.lessons[0] === lesson) steps.push(...unit.notes.map((note): Exercise => ({ kind: 'note', note })))
      for (let i = 0; i < lesson.items.length; i += 3) {
        const part = lesson.items.slice(i, i + 3)
        steps.push(...part.map((item): Exercise => ({ kind: 'intro', item })), ...shuffle(part).map((x) => ex.read(x, lesson.items)), ex.trace(part[0]))
      }
      steps.push(...sample(lesson.items, 3).map((x) => ex.recall(x, lesson.items)))
      if (audio) steps.push(...sample(lesson.items, 2).map((x) => ex.listen(x, lesson.items)))
      steps.push(ex.match(lesson.items))
      return steps
    }
    case 'words': {
      for (let i = 0; i < lesson.items.length; i += 2) {
        const part = lesson.items.slice(i, i + 2)
        steps.push(...part.map((item): Exercise => ({ kind: 'intro', item })), ...shuffle(part).map((x) => ex.read(x, pool)))
      }
      steps.push(...sample(lesson.items, 2).map((x) => ex.recall(x, pool)))
      if (audio) steps.push(ex.listen(sample(lesson.items, 1)[0], pool))
      steps.push(ex.match(lesson.items), ...sample(lesson.items.filter(canScramble), 1).map(ex.scramble), ex.type(sample(lesson.items, 1)[0]))
      return steps
    }
    case 'sentences': {
      steps.push(...unit.notes.map((note): Exercise => ({ kind: 'note', note })))
      for (const item of lesson.items) steps.push({ kind: 'intro', item }, ex.missing(item))
      steps.push(...sample(lesson.items.filter(canBuild), 3).map(ex.build))
      if (audio) steps.push(ex.listen(sample(lesson.items, 1)[0], pool))
      steps.push(ex.speak(sample(lesson.items, 1)[0]))
      return steps
    }
    case 'dialogue':
      return [...dialogueSteps(unit), ...sample(unit.dialogue!.lines.filter((l) => l.me), 2).map((l): Exercise => ({ kind: 'speak', text: l.text, cue: l.cue }))]
    case 'reading': return readingSteps(unit)
    // The learner makes the language: hears it, writes it and says it.
    case 'use': {
      const heard = sample(unit.sentences.filter(canDictate), 2)
      return [
        ...(audio ? heard.map(ex.dictation) : sample(unit.sentences.filter(canBuild), 2).map(ex.build)),
        ...sample(unit.words, 3).map((w) => ex.write(w, course)),
        ex.speak(sample(unit.sentences, 1)[0]),
      ]
    }
    case 'check': return mixed(lesson.items, 12, audio)
    case 'exam': return mixed(lesson.items, 24, audio)
  }
}

/** Graded questions only, spread across skills. Used by checks, level tests, revision and the quick mix. */
export function mixed(items: Item[], count: number, audio: boolean, pool: Item[] = items): Exercise[] {
  const out: Exercise[] = []
  let order = shuffle(items)
  for (let n = 0; out.length < count && items.length; n++) {
    if (n && n % items.length === 0) order = shuffle(items)
    out.push(question(order[n % items.length], n, pool, audio))
  }
  return out
}
function question(i: Item, n: number, pool: Item[], audio: boolean): Exercise {
  const kinds: (() => Exercise)[] =
    i.kind === 'letter' ? [() => ex.read(i, pool), () => ex.recall(i, pool), () => (audio ? ex.listen(i, pool) : ex.read(i, pool))]
    : i.kind === 'word' ? [() => ex.recall(i, pool), () => ex.type(i), () => ex.read(i, pool), () => (canScramble(i) ? ex.scramble(i) : ex.recall(i, pool)), () => (audio ? ex.listen(i, pool) : ex.read(i, pool))]
    : [() => (canBuild(i) ? ex.build(i) : ex.missing(i)), () => ex.missing(i), () => ex.recall(i, pool), () => (audio ? ex.listen(i, pool) : ex.missing(i))]
  return kinds[(n + Math.floor(Math.random() * 2)) % kinds.length]()
}

/** A round for one skill, from the things the learner has met. */
export function skillSteps(course: Course, skill: Skill, items: Item[], units: Unit[], audio: boolean): Exercise[] {
  const words = items.filter((i) => i.kind === 'word'), sentences = items.filter((i) => i.kind === 'sentence')
  const some = (list: Item[], n: number, make: (i: Item) => Exercise) => sample(list, n).map(make)
  const talk = sample(units.filter((u) => u.dialogue), 1).flatMap(dialogueSteps), text = sample(units.filter((u) => u.reading), 1).flatMap(readingSteps)
  switch (skill) {
    case 'reading': return [...some(items, text.length ? 6 : 10, (i) => ex.read(i, items)), ...text]
    case 'listening': return audio ? shuffle([...some(items, 7, (i) => ex.listen(i, items)), ...some(sentences.filter(canDictate), 3, ex.dictation)]) : []
    case 'speaking': return [...talk, ...some([...sentences, ...words], 4, ex.speak)]
    case 'writing': return [...some(words, 5, audio ? ex.spell : ex.type), ...some(words.filter(canScramble), 2, ex.scramble), ...some(words, 3, (i) => ex.write(i, course))]
    case 'vocabulary': return [...some(words, 8, (i) => ex.recall(i, words)), ...(words.length > 4 ? [ex.match(words)] : [])]
    case 'grammar': return shuffle([...some(sentences, 6, ex.missing), ...some(sentences.filter(canBuild), 5, ex.build)])
  }
}
