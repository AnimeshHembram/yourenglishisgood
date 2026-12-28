import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { allItems, CODES, COURSES, HINDI } from '../app/content'
import { MOCKS } from '../app/content/mocks'
import { checkOrder, checkTyped, isRight, normalize, pieces, rightAnswer, spokenParts, tokens } from '../app/core/check'
import { lessonSteps } from '../app/core/exercises'
import { DAY, review } from '../app/core/srs'
import { blankCourse, dayTotals, gameTotals, levelOf, compact, nextLesson, quests, blank, streak, unitOpen, type Entry } from '../app/core/store'
import type { Exercise } from '../app/core/types'
import { games } from '../app/core/games'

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
describe('fairness', () => {
  const s = (code: 'pro' | 'work', text: string) => allItems(code).get(`${code}:s:${text}`)!
  it('accepts other right word orders, and please in any place', () => {
    expect(checkOrder(['last', 'year', 'I', 'went', 'to', 'Goa'], s('pro', 'I went to Goa last year'))).toBe(true)
    expect(checkOrder(['last', 'I', 'year', 'went', 'to', 'Goa'], s('pro', 'I went to Goa last year'))).toBe(false)
    expect(checkOrder(['please', 'can', 'I', 'have', 'some', 'water'], s('pro', 'Can I have some water, please?'))).toBe(true)
  })
  it('cuts long speech into short parts without losing a word', () => {
    for (const m of MOCKS) for (const p of m.parts) {
      const text = p.kind === 'listen' ? p.lines.join(' ') : p.kind === 'read' ? p.text.join(' ') : ''
      for (const max of [70, 140]) {
        const parts = spokenParts(text, max)
        expect(parts.join(' ').replace(/\s+/g, ' ')).toBe(text.replace(/\s+/g, ' ').trim())
        for (const x of parts) expect(x.length).toBeLessThanOrEqual(max + 1)
      }
    }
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
  it('folds old rounds into totals without losing any', () => {
    const s = compact({ ...blank(), log: [e({ day: '2026-01-05' }), e({ day: '2026-01-05', kind: 'lesson' }), e({})] }, new Date(2026, 11, 23))
    expect(s.log).toHaveLength(1)
    expect(gameTotals(s.log, s.past)[0]).toMatchObject({ key: 'scramble', rounds: 2, seconds: 180 })
    expect(compact(s, new Date(2026, 11, 23))).toBe(s)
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

describe.each(MOCKS)('$title', (m) => {
  it('is complete and well formed', () => {
    for (const p of m.parts) {
      if (p.kind === 'listen' || p.kind === 'read') for (const q of p.questions) {
        expect([q.options, q.typed, q.build].filter(Boolean).length, q.q).toBe(1)
        expect(isRight(q, rightAnswer(q)), q.q).toBe(true)
        expect(isRight(q, 'nonsense')).toBe(false)
        if (q.options) {
          expect(q.options.length, q.q).toBeGreaterThan(2)
          expect(new Set(q.options).size, q.q).toBe(q.options.length)
          if (q.options.includes('Not Given')) expect([...q.options].sort()).toEqual(['False', 'Not Given', 'True'])
        }
        for (const a of q.also ?? []) expect(normalize(a).split(' ').sort()).toEqual(normalize(q.build!.join(' ')).split(' ').sort())
      }
      if (p.title === 'Complete the Words' && p.kind === 'read') for (const q of p.questions) {
        const [whole, end] = q.typed!, start = q.q.replace(/[ _]/g, '')
        expect(p.text[1]).toContain(q.q)
        expect(start + end).toBe(whole)
        expect(q.q.match(/_/g)!.length, whole).toBe(end.length)
      }
      if (p.kind === 'listen') for (const l of p.lines) expect(l).toMatch(/^[ab]: /)
      if (p.kind === 'write') {
        expect(p.model.join(' ').split(/\s+/).length, p.title).toBeGreaterThanOrEqual(p.words)
        for (const r of p.table ?? []) expect(r.length).toBe(p.table![0].length)
      }
    }
  })
})
it('has Hindi for every word and sentence of A1, every word of A2 and every first note', () => {
  const units = COURSES.pro.units
  const known = new Set<string>()
  for (const u of units.filter((x) => ['A0', 'A1', 'A2'].includes(x.section))) {
    for (const i of u.items) { if (i.hi) known.add(i.s); if (i.kind === 'word' || (i.kind === 'sentence' && u.section === 'A1')) expect(i.hi, i.s).toBeTruthy() }
    for (const n of u.notes) { if (n.hi) known.add(`! ${n.title}`); if (u.section !== 'A2') expect(n.hi, n.title).toBeTruthy() }
  }
  expect([...HINDI.keys()].filter((k) => !known.has(k))).toEqual([])
})

it('accepts the usual ways to write a time or a price', () => {
  const time = { q: '', typed: ['5:40 pm', '5:40'] }, price = { q: '', typed: ['£4', '4'] }
  for (const a of ['5:40pm', '5:40 PM', '5.40 p.m.']) expect(isRight(time, a), a).toBe(true)
  for (const a of ['£4.00', '£ 4', '4.00']) expect(isRight(price, a), a).toBe(true)
  for (const a of ['400', '£40', '4.50']) expect(isRight(price, a), a).toBe(false)
})

it('keeps the dashboard\'s style names to the dashboard', () => {
  const read = (dir: string) => readdirSync(dir).map((f) => [f, readFileSync(`${dir}/${f}`, 'utf8')] as const)
  const css = readFileSync('app/styles/desk.css', 'utf8').replace(/\/\*[^]*?\*\//g, '')
  // Only names that a rule starts with can reach other pages.
  const own = new Set([...css.matchAll(/(?:^|[,}{])\s*\.([a-z][a-z-]*)/g)].map((m) => m[1]))
  for (const n of ['shell', 'on-desk', 'on-light', 'on-paper', 'worded', 'bare']) own.delete(n)
  expect(own.size).toBeGreaterThan(10)
  for (const [file, text] of ['app/screens', 'app/components', 'app/player'].flatMap(read)) {
    if (file === 'Dashboard.tsx' || file === 'Wallpaper.tsx') continue
    const used = [...text.matchAll(/className=(?:"([^"]*)"|\{([^}]*)\})/g)].flatMap((m) => (m[1] ?? m[2]).match(/[a-z][a-z-]*/g) ?? [])
    expect(used.filter((n) => own.has(n)), file).toEqual([])
  }
})
