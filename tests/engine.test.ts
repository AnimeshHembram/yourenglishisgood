import { describe, expect, it } from 'vitest'
import { allItems, CODES, COURSES } from '../src/content'
import { checkOrder, checkTyped, normalize, pieces, tokens } from '../src/engine/check'
import { lessonSteps } from '../src/engine/exercises'
import { DAY, review } from '../src/engine/srs'
import { blankCourse, dayTotals, gameTotals, levelOf, nextLesson, quests, blank, streak, unitOpen, type Entry } from '../src/engine/store'
import type { Exercise } from '../src/engine/types'
import { games } from '../src/engine/games'

const good = (s: Exercise, where: string) => {
  if (s.kind === 'choice') {
    expect(s.options.length, where).toBeGreaterThan(1)
    expect(new Set(s.options.map((o) => o.label)).size, `${where}: ${s.ask}`).toBe(s.options.length)
    expect(s.answer, where).toBeGreaterThanOrEqual(0)
  }
  if (s.kind === 'match') expect(s.items.length, where).toBeGreaterThan(1)
  if (s.kind === 'build') expect(checkOrder(s.tiles, s.item), where).toBe(false)
  if (s.kind === 'scramble') expect(s.tiles.join('')).not.toBe(s.item.s)
}

describe('answers', () => {
  const color = allItems('us').get('us:w:color')!
  it('spots one-letter slips and ignores capitals', () => {
    expect(checkTyped(' Color ', color)).toBe('correct')
    expect(checkTyped('colour', color)).toBe('close')
    expect(checkTyped('house', color)).toBe('wrong')
  })
  it('accepts a second spelling and curly quotes', () => {
    expect(checkTyped('analyse', allItems('toefl').get('toefl:w:analyze')!)).toBe('correct')
    expect(normalize('What\u2019s up?')).toBe(normalize("what's up"))
  })
  it('cuts words and sentences into tiles', () => {
    expect(pieces('station')).toEqual([...'station'])
    expect(pieces('breakfast').join('')).toBe('breakfast')
    expect(tokens("Don't worry, I will help you")).toEqual(["don't", 'worry', 'I', 'will', 'help', 'you'])
    expect(tokens("I'm here.")[0]).toBe("I'm")
  })
})
describe('dashboard', () => {
  const e = (x: Partial<Entry>): Entry => ({ id: Math.random(), day: '2026-12-23', course: 'pro', kind: 'game', key: 'scramble', title: 'Word scramble', right: 5, total: 8, seconds: 90, done: true, ...x })
  it('counts a streak across days, months and an unfinished today', () => {
    expect(streak({ '2026-12-21': 3, '2026-12-22': 1 }, new Date(2026, 11, 23))).toBe(2)
    expect(streak({ '2026-12-31': 1, '2027-01-01': 1 }, new Date(2027, 0, 1))).toBe(2)
    expect(streak({ '2026-12-20': 1 }, new Date(2026, 11, 23))).toBe(0)
  })
  it('works out levels', () => {
    expect(levelOf(0)).toEqual({ level: 1, into: 0, need: 100 })
    expect(levelOf(100).level).toBe(2)
    expect(levelOf(299)).toEqual({ level: 2, into: 199, need: 200 })
    expect(levelOf(300).level).toBe(3)
  })
  it('finds the most played game and leaves lessons out', () => {
    const t = gameTotals([e({}), e({}), e({ key: 'match', title: 'Match the words', seconds: 900 }), e({ kind: 'lesson', key: 'greetings.1' }), e({ kind: 'lesson', key: 'greetings.1' }), e({ kind: 'lesson', key: 'greetings.1' })])
    expect(t.map((g) => [g.key, g.rounds, g.seconds])).toEqual([['scramble', 2, 180], ['match', 1, 900]])
  })
  it('fills quests from today only', () => {
    const s = { ...blank(), days: { '2026-12-23': 25 }, log: [e({}), e({}), e({ done: false }), e({ day: '2026-12-22' })], claimed: { '2026-12-23': ['answers'], '2026-12-22': ['games'] } }
    expect(quests(s, '2026-12-23').map((q) => [q.id, q.have, q.need, q.claimed])).toEqual([['answers', 20, 20, true], ['lesson', 0, 1, false], ['games', 2, 3, false]])
  })
  it('sums up one day only', () => {
    const t = dayTotals([e({}), e({}), e({ day: '2026-12-22' }), e({ course: 'ielts' })], '2026-12-23')
    expect(t.map((x) => [x.course, x.rounds, x.right])).toEqual([['pro', 2, 10], ['ielts', 1, 5]])
  })
})
it('spaces revision and brings mistakes back at once', () => {
  let c = review(undefined, true, 0); expect(c.ivl).toBe(1)
  c = review(c, true, DAY); expect(c.ivl).toBe(3)
  expect(review(c, false, 5 * DAY).due).toBe(5 * DAY)
})
describe.each(CODES)('%s course', (code) => {
  const course = COURSES[code]
  const written = course.units.filter((u) => u.words.length)
  it('has complete units', () => {
    expect(new Set(course.units.map((u) => u.id)).size).toBe(course.units.length)
    for (const u of written) {
      expect(u.words.length, u.id).toBe(8)
      expect(u.sentences.length, u.id).toBe(5)
      expect(u.notes.length, u.id).toBe(1)
      expect(!!u.dialogue || !!u.reading, u.id).toBe(true)
      for (const q of u.reading?.questions ?? []) expect(q.options.length, q.q).toBeGreaterThan(2)
      for (const l of u.dialogue?.lines ?? []) if (l.me) expect(l.wrong!.length, l.text).toBe(2)
    }
  })
  it('has unique items whose meaning does not contain the answer', () => {
    const ids = new Set<string>(), means = new Set<string>()
    for (const i of course.units.flatMap((u) => u.items)) {
      expect(ids.has(i.id), i.id).toBe(false); ids.add(i.id)
      expect(means.has(i.en), i.en).toBe(false); means.add(i.en)
      if (i.kind === 'word') expect(` ${normalize(i.en)} `.includes(` ${normalize(i.s)} `), `${i.s} = ${i.en}`).toBe(false)
      if (i.gap) expect(i.gap.options.length, i.s).toBeGreaterThan(2)
    }
  })
  it('lists other word orders made of the same words', () => {
    for (const i of course.units.flatMap((u) => u.sentences)) for (const a of i.alts ?? []) expect(normalize(a).split(' ').sort()).toEqual(normalize(i.s).split(' ').sort())
  })
  it('builds every lesson and every game, with and without sound', () => {
    for (const audio of [true, false]) for (let n = 0; n < 5; n++) {
      for (const u of course.units) for (const l of u.lessons) {
        const steps = lessonSteps(course, l, audio)
        expect(steps.length, l.id).toBeGreaterThan(2)
        steps.forEach((s) => good(s, l.id))
        if (!audio) expect(steps.some((s) => s.kind === 'choice' && s.listen)).toBe(false)
      }
      for (const g of games(course, blankCourse(), audio).flatMap(([, x]) => x)) {
        if (g.blocked) continue
        const steps = g.steps()
        expect(steps.length, g.id).toBeGreaterThan(2)
        steps.forEach((s) => good(s, g.id))
      }
    }
  })
  it('opens units in the right way', () => {
    const l = blankCourse()
    expect(nextLesson(l, course.units)!.unit).toBe(course.units[0])
    expect(unitOpen(l, course, 1)).toBe(code !== 'pro')
    l.best[`${course.units[0].id}.check`] = 0.8
    expect(unitOpen(l, course, 1)).toBe(true)
  })
})
