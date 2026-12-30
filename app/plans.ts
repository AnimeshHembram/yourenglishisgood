import type { CourseCode } from './core/types'

/* ---------------------------------------------------------------------------
   FREE AND PAID. This is the only file to edit to decide what costs money.
   Read docs/PLANS.md first.
   --------------------------------------------------------------------------- */

/** While this is false, everything is free. The Plus page shows the rules below as a plan that is coming. */
export const SELLING = false

/** The paid plan. `buy` is the address of your payment page. `help` is where a buyer writes when a key does not work. */
export const PLUS = { name: 'Plus', price: '', buy: '', help: '' }

/** Numbers of keys that must stop working, for example after a refund. */
export const STOPPED: string[] = []

/**
 * What the free plan includes:
 *   true   free for everyone
 *   false  only in the paid plan
 *   3      free three times a day, without limit in the paid plan
 */
export type Rule = boolean | number
export interface Feature { name: string; free: Rule; /** The free ones of a group share one line in the comparison: its name when all are free, and the second name when some are not. */ group?: [string, string]; /** On or off only: a number a day makes no sense. */ onOff?: true }

const course = (name: string): Feature => ({ name, free: true, group: ['All five courses', 'The other courses'], onOff: true })
const level = (name: string): Feature => ({ name: `Scratch to Pro: ${name}`, free: true, group: ['Every level of Scratch to Pro', 'The other levels of Scratch to Pro'], onOff: true })
const game = (name: string): Feature => ({ name: `Game: ${name}`, free: true, group: ['Every game', 'The other games'] })

export const FEATURES = {
  'course.pro': course('Scratch to Pro'),
  'course.ielts': { ...course('IELTS course'), free: false },
  'course.toefl': course('TOEFL course'),
  'course.us': course('American English course'),
  'course.work': course('Business and profession course'),

  'level.A0': level('A0, letters'),
  'level.A1': level('A1'),
  'level.A2': level('A2'),
  'level.B1': { ...level('B1'), free: false },
  'level.B2': level('B2'),
  'level.C1': level('C1'),

  lessons: { name: 'Lessons', free: true },
  review: { name: "Today's review", free: true },
  practice: { name: 'Skill and grammar practice', free: true },
  dictation: { name: 'Dictation, listening and writing', free: 1 },
  tests: { name: 'Practice tests for IELTS and TOEFL', free: false },

  games: { name: 'Rounds of any game', free: 3 },
  'game.revision': game('Revision'),
  'game.mistakes': game('Mistakes'),
  'game.flashcards': game('Flashcards'),
  'game.mix': game('Quick mix'),
  'game.match': game('Match the words'),
  'game.scramble': game('Word scramble'),
  'game.speed': { ...game('Speed round'), free: false },
  'game.builder': game('Sentence builder'),
  'game.missing': game('Missing word'),
  'game.listen': game('Listen and identify'),
  'game.dictation': game('Sentence dictation'),
  'game.say': game('Say it aloud'),
  'game.trace': game('Trace letters'),
  'game.spelling': game('Spelling'),
  'game.write': game('Write a sentence'),
  'game.conversation': game('Conversations'),
  'game.reading': game('Reading'),

  diary: { name: 'Writing in the diary', free: false, onOff: true },
  weather: { name: 'Weather in your city', free: false, onOff: true },
  wallpapers: { name: 'Changing the wallpaper', free: false, onOff: true },
} satisfies Record<string, Feature>

export type FeatureId = keyof typeof FEATURES
export const courseFeature = (code: CourseCode) => `course.${code}` as FeatureId
