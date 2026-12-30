import type { CourseCode } from './core/types'

/* ---------------------------------------------------------------------------
   FREE AND PAID. This is the only file to edit to decide what costs money.
   Read docs/PLANS.md first.
   --------------------------------------------------------------------------- */

/** While this is false, everything is free. The table on the Plus page is separate: app/content/plan-table.ts. */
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
export interface Feature { name: string; free: Rule; /** On or off only: a number a day makes no sense. */ onOff?: true }

const course = (name: string): Feature => ({ name, free: true, onOff: true })
const level = (name: string): Feature => ({ name: `Scratch to Pro: ${name}`, free: true, onOff: true })
const game = (name: string): Feature => ({ name: `Game: ${name}`, free: true })

/** How many units of the IELTS, TOEFL and business courses are free. */
export const INTRO = 3

export const FEATURES = {
  'course.pro': course('Scratch to Pro'),
  'course.ielts': course('IELTS course'),
  'course.toefl': course('TOEFL course'),
  'course.us': course('American English course'),
  'course.uk': course('British English course'),
  'course.work': course('Business and profession course'),

  'level.A0': level('A0, letters'),
  'level.A1': level('A1'),
  'level.A2': level('A2'),
  'level.B1': level('B1'),
  'level.B2': level('B2'),
  'level.C1': level('C1'),

  lessons: { name: 'Lessons', free: true },
  review: { name: "Today's review", free: true },
  practice: { name: 'Skill and grammar practice', free: true },
  dictation: { name: 'Dictation, listening and writing', free: true },
  tests: { name: 'Practice tests for IELTS and TOEFL', free: true },

  games: { name: 'Rounds of any game', free: true },
  'game.revision': game('Revision'),
  'game.mistakes': game('Mistakes'),
  'game.flashcards': game('Flashcards'),
  'game.mix': game('Quick mix'),
  'game.match': game('Match the words'),
  'game.scramble': game('Word scramble'),
  'game.speed': game('Speed round'),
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

  // The introduction of these courses is free. INTRO says how many units that is.
  'more.ielts': { name: 'The full IELTS course', free: false, onOff: true },
  'more.toefl': { name: 'The full TOEFL course', free: false, onOff: true },
  'more.work': { name: 'The full Business and profession course', free: false, onOff: true },
  'tests.more': { name: 'More practice tests', free: false, onOff: true },
  'plus.plan': { name: 'Your personal plan', free: false, onOff: true },
  'plus.revision': { name: 'Smart revision', free: false, onOff: true },
  'plus.report': { name: 'The detailed report', free: false, onOff: true },
  'plus.speaking': { name: 'The speaking studio', free: false, onOff: true },
  'plus.toolkit': { name: 'The career toolkit', free: false, onOff: true },

  diary: { name: 'Writing in the diary', free: true, onOff: true },
  weather: { name: 'Weather in your city', free: true, onOff: true },
  wallpapers: { name: 'Changing the wallpaper', free: true, onOff: true },
} satisfies Record<string, Feature>

export type FeatureId = keyof typeof FEATURES
export const courseFeature = (code: CourseCode) => `course.${code}` as FeatureId
