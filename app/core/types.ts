export type CourseCode = 'pro' | 'ielts' | 'toefl' | 'us' | 'uk' | 'work'
export type Skill = 'reading' | 'writing' | 'listening' | 'speaking' | 'vocabulary' | 'grammar'

/** Anything a learner can study and revise: a letter, a word or a sentence. */
export interface Item {
  id: string
  kind: 'letter' | 'word' | 'sentence'
  /** The English text. */
  s: string
  /** Meaning in simple English. For sentences, what you would use it for. For letters, a picture and its word. */
  en: string
  /** Hindi meaning, for the first two levels. */
  hi?: string
  note?: string
  /** Sound spelling, only where the spelling misleads. */
  say?: string
  /** Other accepted spellings or word orders. */
  alts?: string[]
  /** One blank with written wrong answers. The first option is right. */
  gap?: { before: string; after: string; options: string[] }
  unitId: string
}
export interface Note { title: string; body: string; hi?: string }
export interface TalkLine { me: boolean; text: string; cue?: string; wrong?: string[] }
export interface Dialogue { title: string; lines: TalkLine[] }
export interface Reading { title: string; lines: string[]; questions: { q: string; options: string[] }[] }
export interface Unit {
  id: string
  /** Units with the same section are shown together. In Scratch to Pro it is the level, A0 to C1. */
  section: string
  title: string
  head: string
  goal: string
  items: Item[]
  words: Item[]
  sentences: Item[]
  notes: Note[]
  dialogue?: Dialogue
  reading?: Reading
  lessons: Lesson[]
}
export type LessonKind = 'letters' | 'words' | 'sentences' | 'dialogue' | 'reading' | 'use' | 'check' | 'exam'
export interface Lesson { id: string; unitId: string; kind: LessonKind; title: string; items: Item[] }
export interface Course {
  code: CourseCode
  name: string
  about: string
  /** Accent used when the learner has not chosen one. */
  accent: 'en-US' | 'en-GB' | 'en-IN'
  /** Units open one after another. Otherwise all are open. */
  inOrder: boolean
  units: Unit[]
}

/** One question. It has `options` (the first is right), or `typed` answers that count as right, or a sentence to `build`. */
export interface TestQuestion {
  q: string
  options?: string[]
  typed?: string[]
  /** The tiles in the right order. `also` lists other right orders as whole sentences. */
  build?: string[]
  also?: string[]
  /** Heard once, instead of shown. */
  say?: string
}
type Marks = 'listen' | 'read' | 'write'
/** One timed part of a practice test. Listening lines start with "a: " or "b: " for the speaker. */
export type TestPart = { title: string } & (
  | { kind: 'listen'; as?: Marks; minutes: number; intro: string; lines: string[]; questions: TestQuestion[] }
  | { kind: 'read'; as?: Marks; minutes: number; text: string[]; questions: TestQuestion[] }
  | { kind: 'write'; minutes: number; words: number; task: string[]; table?: string[][]; checklist: string[]; model: string[] }
  | { kind: 'speak'; prompts: { q: string; prep?: number; seconds: number; model: string; hear?: boolean }[]; checklist: string[] }
)
export interface Mock { id: string; course: CourseCode; title: string; about: string; parts: TestPart[] }

export type Exercise =
  | { kind: 'intro'; item: Item }
  | { kind: 'note'; note: Note }
  | {
      kind: 'choice'; skill: Skill; ask: string
      prompt?: string; english?: boolean
      listen?: string; talk?: TalkLine[]; passage?: string[]
      options: { label: string; english: boolean; name?: string }[]; answer: number; item?: Item; why?: string
    }
  | { kind: 'match'; skill: Skill; items: Item[] }
  | { kind: 'build'; skill: Skill; item: Item; tiles: string[] }
  | { kind: 'type'; skill: Skill; item: Item; listen?: boolean }
  | { kind: 'scramble'; skill: Skill; item: Item; tiles: string[] }
  | { kind: 'dictation'; skill: Skill; item: Item }
  /** A whole paragraph to write down. */
  | { kind: 'passage'; skill: Skill; title: string; text: string; level: string }
  /** The learner's own sentence with a word. `example` is one from the course, shown afterwards. */
  | { kind: 'write'; skill: Skill; item: Item; least: number; example?: string }
  | { kind: 'trace'; item: Item }
  | { kind: 'speak'; text: string; cue?: string; say?: string }
  | { kind: 'flash'; item: Item }
