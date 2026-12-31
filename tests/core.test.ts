import { fill, TOOLS } from '../app/content/toolkit'
import { GROUP_OF, GROUPS, TOPICS } from '../app/content/talks'
import { lessonNeeds, testNeeds, unitNeeds } from '../app/core/needs'
import { doneTasks, forecast, makeTasks, MINUTES } from '../app/core/plan'
import { report, testReport } from '../app/core/report'
import { choose, dueWeek, known, memory, smartSteps, type Choice } from '../app/core/revision'
import { measure, talkAdvice } from '../app/core/talk'
import { attemptOf } from '../app/screens/Test'
import { GARDEN, MOVES } from '../app/content/garden'
import { notices } from '../app/core/notices'
import { roadmap, GOALS } from '../app/core/roadmap'
import { catchUp, weekReport, type State } from '../app/core/store'
import { PLAN_TABLE } from '../app/content/plan-table'
import { enter, leftFor } from '../app/core/access'
import { checkKey, running } from '../app/core/licence'
import { FEATURES, PLUS, SELLING, type Feature } from '../app/plans'
import { PUBLIC_KEY } from '../app/public-key'
import { lastDay, makeKey, newPair } from '../tools/keys.mjs'
import { COMPREHENSION, comprehensionRound, PARAGRAPHS, paragraphFor, PARTS, partsToday, stage } from '../app/core/comprehension'
import { letterWord, LETTER_UNITS } from '../app/content/letters'
import { checkPassage, dictationParts } from '../app/core/check'
import { cityOf, degrees, namesFor, readWeather, skyOf } from '../app/core/weather'
import { BY_TIME, CASUAL, greetingFor, partOf } from '../app/content/greetings'
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { allItems, CODES, COURSES, HINDI } from '../app/content'
import { MOCKS } from '../app/content/mocks'
import { checkDictation, checkOrder, checkTyped, isRight, sentencePoints, usesWord, normalize, pieces, rightAnswer, spokenParts, tokens } from '../app/core/check'
import { canDictate, lessonSteps } from '../app/core/exercises'
import { DAY, review } from '../app/core/srs'
import { joinDiaries, countWords, settled, blankCourse, holdOf, SKILLS, skillScores, dayTotals, gameTotals, levelOf, compact, nextLesson, quests, blank, streak, unitOpen, type Entry } from '../app/core/store'
import type { Exercise, Item } from '../app/core/types'
import { games, reviewRound, skillRound } from '../app/core/games'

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
    if (['Dashboard.tsx', 'Wallpaper.tsx', 'Art.tsx'].includes(file)) continue
    const used = [...text.matchAll(/className=(?:"([^"]*)"|\{([^}]*)\})/g)].flatMap((m) => (m[1] ?? m[2]).match(/[a-z][a-z-]*/g) ?? [])
    expect(used.filter((n) => own.has(n)), file).toEqual([])
  }
})

describe('dictation', () => {
  const s = (t: string) => ({ id: 'x', kind: 'sentence', s: t, en: '', unitId: 'u' }) as Item
  it('ignores capitals, marks and short forms', () => {
    expect(checkDictation('i am going home', s("I'm going home.")).ok).toBe(true)
    expect(checkDictation("I DON'T know!", s('I do not know')).ok).toBe(true)
    expect(checkDictation('she cant swim', s("She can't swim")).ok).toBe(false)
    expect(checkDictation('she cannot swim', s("She can't swim")).ok).toBe(true)
  })
  it('forgives one slip and names missing words', () => {
    expect(checkDictation('Where is the staton', s('Where is the station?'))).toMatchObject({ ok: true, slip: 'station' })
    expect(checkDictation('Where the station', s('Where is the station?'))).toMatchObject({ ok: false, missed: ['is'] })
    expect(checkDictation('Where is is the station', s('Where is the station?'))).toMatchObject({ ok: false, extra: 1, missed: [] })
    expect(checkDictation('station the is where', s('Where is the station?')).ok).toBe(false)
  })
  it('accepts every sentence of every course as written', () => {
    for (const c of CODES) for (const i of allItems(c).values()) if (canDictate(i)) expect(checkDictation(i.s, i).ok, i.s).toBe(true)
  })
})
describe('own sentences', () => {
  it('finds a word in its usual forms and not inside other words', () => {
    for (const [text, word] of [['She studies hard.', 'study'], ['We stopped there.', 'stop'], ['He is making tea.', 'make'], ['I went home.', 'go'], ['Two boxes fell.', 'box'], ['They were happier.', 'happy'], ['I looked after him.', 'look after'], ['The children ran.', 'child'], ['He took her advice.', "take someone's advice"]] as const) expect(usesWord(text, word), `${word}: ${text}`).toBe(true)
    for (const [text, word] of [['I like cartoons.', 'car'], ['The category is new.', 'cat'], ['A capital city.', 'cap'], ['I am here.', 'go'], ['The sunset was red.', 'sun'], ['I like tea.', 'make tea']] as const) expect(usesWord(text, word), `${word}: ${text}`).toBe(false)
  })
  it('finds every word of every course in itself', () => {
    for (const c of CODES) for (const i of allItems(c).values()) if (i.kind === 'word') expect(usesWord(`We say ${i.s} here.`, i.s), i.s).toBe(true)
  })
  it('checks the four points', () => {
    const item = { id: 'x', kind: 'word', s: 'market', en: '', unitId: 'u' } as Item
    expect(sentencePoints('I go to the market.', item, 5).every((p) => p.ok)).toBe(true)
    expect(sentencePoints('i go to the market', item, 5).map((p) => p.ok)).toEqual([true, true, false, false])
    expect(sentencePoints('Market.', item, 3).map((p) => p.ok)).toEqual([true, false, true, true])
  })
})
describe('review, skills and rounds', () => {
  it('fills a round for every skill in every course, for a new learner too', () => {
    for (const c of CODES) for (const sound of [true, false]) for (const skill of SKILLS) {
      const r = skillRound(COURSES[c], blankCourse(), skill, sound)
      if (skill === 'listening' && !sound) expect(r.steps).toEqual([])
      else expect(r.steps.length, `${c} ${skill}`).toBeGreaterThan(3)
      r.steps.forEach((x) => good(x, `${c} ${skill}`))
    }
  })
  it('keeps a review to a comfortable size', () => {
    const due = [...allItems('pro').values()].slice(0, 40)
    expect(reviewRound(COURSES.pro, due, true).steps).toHaveLength(15)
    expect(reviewRound(COURSES.pro, due.slice(0, 1), true).steps).toHaveLength(1)
  })
  it('scores a skill only after a few answers', () => {
    const l = { ...blankCourse(), skills: { reading: { recent: [1, 1, 0, 1] }, writing: { recent: [1, 0, 1, 0, 1] } } }
    expect(skillScores(l).find((x) => x.skill === 'reading')?.score).toBeUndefined()
    expect(skillScores(l).find((x) => x.skill === 'writing')?.score).toBeCloseTo(0.6)
    expect([holdOf(), holdOf({ ivl: 3 }), holdOf({ ivl: 21 })]).toEqual(['new', 'learning', 'known'])
  })
  it('gives every unit a Use it lesson just before its check', () => {
    for (const c of CODES) for (const u of COURSES[c].units) if (u.sentences.length) expect(u.lessons.at(-2)?.kind, u.id).toBe('use')
  })
})

it('moves settings to the main look once and keeps later choices', () => {
  const b = blank().settings
  expect([b.wall, b.theme]).toEqual(['hello', 'dark'])
  const pick = (s: object) => { const x = settled(b, s); return [x.wall, x.theme] }
  expect(pick({ wall: 'work', theme: 'system' })).toEqual(['hello', 'dark'])
  expect(pick({ wall: 'dream', theme: 'light' })).toEqual(['dream', 'light'])
  expect(pick({ wall: 'work', theme: 'system', look: b.look })).toEqual(['work', 'system'])
})

it('never loses diary pages when a backup is put back', () => {
  const now = { '2026-12-29': 'Old and more.', '2026-12-30': 'New today.' }, backup = { '2026-12-28': 'Before.', '2026-12-29': 'Old' }
  expect(joinDiaries(backup, now)).toEqual({ '2026-12-28': 'Before.', '2026-12-29': 'Old and more.', '2026-12-30': 'New today.' })
  expect(joinDiaries({ a: 'One' }, { a: 'Two' })).toEqual({ a: 'One\n\nTwo' })
  expect(joinDiaries({ a: 'One' }, { a: 'One' })).toEqual({ a: 'One' })
  expect([countWords(''), countWords('  I  am\nhappy. ')]).toEqual([0, 3])
})

it('the dashboard greets by the time of day, then casually', () => {
  expect([4, 5, 11, 12, 16, 17, 21, 22].map(partOf)).toEqual(['night', 'morning', 'morning', 'afternoon', 'afternoon', 'evening', 'evening', 'night'])
  expect(greetingFor('morning', 0)).toBe(BY_TIME.morning)
  expect(greetingFor('evening', 6)).toBe(BY_TIME.evening)
  expect(new Set(CASUAL.map((_, i) => greetingFor('night', i * 2 + 1))).size).toBe(CASUAL.length)
})

it('the weather is read safely', () => {
  expect([0, 2, 3, 45, 51, 65, 73, 80, 86, 95].map((c) => skyOf(c).kind)).toEqual(['sun', 'part', 'cloud', 'fog', 'rain', 'rain', 'snow', 'rain', 'snow', 'storm'])
  expect(skyOf(0, false).kind).toBe('moon')
  expect([degrees(24.4, false), degrees(-0.3, false), degrees(0, true)]).toEqual(['24°', '0°', '32°'])
  expect(namesFor(' Bangalore ')).toEqual(['Bengaluru', 'Bangalore'])
  expect(cityOf({ name: 'X', lat: '1', lon: 2 })).toBeUndefined()
  expect(cityOf({ name: 'Ranchi', lat: 23.34, lon: 85.31 })).toEqual({ name: 'Ranchi', area: '', lat: 23.34, lon: 85.31, f: false })
  expect(readWeather('1,2', { daily: { time: ['2026-12-30', '2026-12-31'], weather_code: [3, null] }, current: { temperature_2m: 21, weather_code: 1, is_day: 0 } }, 5)).toEqual({ place: '1,2', at: 5, day: false, days: { '2026-12-30': 3 }, temp: 21, code: 1 })
  expect(readWeather('1,2', { error: true }, 5).days).toEqual({})
})

describe('dictation, listening and writing', () => {
  const size = (t: string) => t.split(' ').length
  const pro = COURSES.pro
  it('has eight paragraphs for each level, and they grow', () => {
    expect(Object.keys(PARAGRAPHS)).toEqual(['A0', 'A1', 'A2', 'B1', 'B2', 'C1'])
    let last = 0
    for (const list of Object.values(PARAGRAPHS)) {
      expect(list).toHaveLength(8)
      for (const p of list) { expect(size(p.text)).toBeGreaterThanOrEqual(last); last = size(p.text); expect(p.text, p.title).toMatch(/^[A-Z][A-Za-z ,.;'-]+\.$/) }
    }
    expect([0, 1, 2, 3, 4].map((n) => paragraphFor('A1', 0, n))[4]).toBe(paragraphFor('A1', 0, 0))
    expect(paragraphFor('A1', 1, 3)).toBe(PARAGRAPHS.A1[7])
  })
  it('cuts a paragraph into short pieces without losing a word', () => {
    for (const p of Object.values(PARAGRAPHS).flat()) {
      expect(dictationParts(p.text).join(' ')).toBe(p.text)
      expect(Math.max(...dictationParts(p.text).map(size)), p.title).toBeLessThanOrEqual(12)
    }
  })
  it('marks a paragraph word by word', () => {
    const t = "I have a dog. It's very big."
    expect(checkPassage('i have a dog it is very big', t).score).toBe(1)
    const r = checkPassage('I have dog. It is veri big today', t)
    expect(r.words.map((w) => w.mark)).toEqual(['right', 'right', 'missed', 'right', 'right', 'slip', 'right'])
    expect(r.extra).toBe(1)
    expect(checkPassage('', t).score).toBe(0)
  })
  it('makes three questions, five words and a paragraph for every course', () => {
    for (const course of Object.values(COURSES)) for (const audio of [true, false]) {
      const r = comprehensionRound(course, blankCourse(), [], 'questions', audio)
      expect(r.parts.map((p) => p.id)).toEqual(PARTS.map((p) => p.id))
      expect(r.steps.slice(0, r.parts[0].until).filter((x) => x.kind !== 'intro')).toHaveLength(3)
      const words = r.steps.slice(r.parts[0].until, r.parts[1].until)
      expect(words).toHaveLength(5)
      for (const w of words) expect(w.kind === 'type' && !!w.item.en && !!w.listen === audio).toBe(true)
      expect(r.steps.at(-1)!.kind).toBe('passage')
      expect(comprehensionRound(course, blankCourse(), [], 'paragraph', audio).steps).toHaveLength(1)
    }
  })
  it('follows the level', () => {
    expect(stage(pro, blankCourse()).level).toBe('A0')
    const upTo = (level: string) => ({ ...blankCourse(), placed: pro.units.slice(0, pro.units.findIndex((u) => u.section === level)).map((u) => u.id) })
    for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) expect(stage(pro, upTo(lv))).toEqual({ level: lv, far: 0 })
    expect(stage(pro, { ...blankCourse(), placed: pro.units.map((u) => u.id) })).toEqual({ level: 'C1', far: 1 })
    expect(comprehensionRound(pro, upTo('A2'), [], 'words', true).steps.filter((x) => x.kind === 'type')).toHaveLength(5)
  })
  it('knows the meaning of every letter word, and which parts are done', () => {
    for (const i of LETTER_UNITS.flatMap((u) => u.items).map(letterWord)) { expect(i.hi, i.s).toBeTruthy(); expect(i.en.split(' ').length, i.s).toBeGreaterThan(2) }
    const e = { id: 1, day: '2026-12-30', course: 'pro' as const, kind: 'lesson' as const, key: COMPREHENSION, title: '', right: 1, total: 1, seconds: 1, done: true, parts: ['words'] }
    expect([...partsToday([e], 'pro', '2026-12-30')]).toEqual(['words'])
    expect(partsToday([e], 'ielts', '2026-12-30').size).toBe(0)
  })
})

describe('free and paid', () => {
  const pair = newPair(), other = newPair()
  const pub = (p: ReturnType<typeof newPair>) => { const { x, y } = p.publicKey.export({ format: 'jwk' }); return { x: x!, y: y! } }
  it('is only on sale when buyers can pay and get a key', () => {
    if (SELLING) { expect(PUBLIC_KEY, 'run npm run keys:setup').toBeTruthy(); expect(PLUS.price).toBeTruthy(); expect(PLUS.buy).toMatch(/^https:/); expect(PLUS.help).toBeTruthy() }
  })
  it('has a sensible rule for every feature', () => {
    for (const [id, f] of Object.entries(FEATURES) as [string, Feature][]) {
      if (typeof f.free === 'number') { expect(Number.isInteger(f.free) && f.free > 0, id).toBe(true); expect(f.onOff, id).toBeUndefined() }
    }
    for (const c of CODES) { expect(FEATURES).toHaveProperty([`course.${c}`]); for (const [, list] of games(COURSES[c], blankCourse(), true)) for (const g of list) expect(FEATURES, g.id).toHaveProperty([`game.${g.id}`]) }
    for (const u of COURSES.pro.units) expect(FEATURES).toHaveProperty([`level.${u.section}`])
  })
  it('counts limited features by the day', () => {
    const used = { day: '2026-12-30', n: { games: 2 } }
    expect(leftFor(3, 'games', false, used, '2026-12-30')).toBe(1)
    expect(leftFor(1, 'games', false, used, '2026-12-30')).toBe(0)
    expect(leftFor(3, 'games', false, used, '2026-12-31')).toBe(3)
    expect(leftFor(false, 'tests', false, used, '2026-12-30')).toBe(0)
    for (const r of [false, 1]) expect(leftFor(r, 'games', true, used, '2026-12-30')).toBe(Infinity)
  })
  it('keeps everything open while nothing is on sale', () => {
    if (SELLING) return
    let ran = 0
    enter(['tests', 'games', 'diary'], () => ran++)
    expect(ran).toBe(1)
  })
  it('never locks basic learning, games or small comforts', () => {
    for (const [id, f] of Object.entries(FEATURES) as [string, Feature][])
      if (/^(level|game)\.|^course\.(pro|us|uk)$|^(lessons|practice|games|diary|weather|wallpapers)$/.test(id)) expect(f.free, id).toBe(true)
  })
  it('shows the agreed table', () => {
    expect(PLAN_TABLE.map((f) => [f.name, f.free, f.plus].join(' | '))).toEqual([
      'Basic English lessons | Full | Full',
      'Grammar and vocabulary | Full | Full',
      'Educational games | Full | Full',
      'Daily practice | Full | Full',
      'Basic progress dashboard | Full | Full',
      'Personal learning roadmap | Basic | Personalised',
      'Smart revision system | Basic | Advanced',
      'Progress reports | Basic | Detailed',
      'IELTS and TOEFL preparation | Introductory | Full',
      'Career English toolkit | Introductory | Full',
      'Advanced mock tests and analytics | Limited | Full',
      'Speaking and conversation practice | Basic | Advanced',
    ])
    // A row that is not built yet must say so here and in the table.
    expect(PLAN_TABLE.filter((f) => f.planned).map((f) => f.name)).toEqual([])
  })
  it('keeps the table apart from the locks', () => {
    const read = (f: string) => readFileSync(new URL(`../app/${f}`, import.meta.url), 'utf8')
    expect(read('content/plan-table.ts')).not.toMatch(/^import/m)
    for (const f of ['plans.ts', 'core/access.ts', 'core/licence.ts', 'components/Plus.tsx']) expect(read(f), f).not.toMatch(/from .*plan-table/)
  })
  it('accepts a real key and nothing else', async () => {
    const key = makeKey(pair.privateKey, { id: 'ab12', name: 'Zoë अनु', until: '2027-01-31' })
    expect(await checkKey(` ${key.slice(0, 40)}\n ${key.slice(40)} `, pub(pair), [])).toEqual({ ok: true, licence: { id: 'ab12', name: 'Zoë अनु', until: '2027-01-31' } })
    expect(await checkKey(key, pub(pair), ['ab12'])).toEqual({ ok: false, why: 'stopped' })
    const longer = Buffer.from(JSON.stringify({ id: 'ab12', name: 'x' })).toString('base64url')
    for (const bad of [makeKey(other.privateKey, { id: 'ab12', name: 'x' }), key.replace(/\.[^.]+\./, `.${longer}.`), key.slice(0, -4), 'PLUS.a.b', 'hello', ''])
      expect((await checkKey(bad, pub(pair), [])).ok, bad).toBe(false)
    expect((await checkKey(key, undefined, [])).ok).toBe(false)
  })
  it('runs to the end of the last day', () => {
    const l = { id: 'a', name: 'b', until: '2027-01-31' }
    expect([running(l, '2027-01-31'), running(l, '2027-02-01'), running({ id: 'a', name: 'b' }, '2099-01-01'), running(undefined)]).toEqual([true, false, true, false])
    expect(lastDay(365, new Date(2026, 11, 30))).toBe('2027-12-30')
  })
})

describe('roadmap and week', () => {
  const pro = COURSES.pro
  it('knows every stage and where the learner is', () => {
    const start = roadmap(pro, blankCourse())
    expect(start.stages.map((s) => s.id)).toEqual(['A0', 'A1', 'A2', 'B1', 'B2', 'C1'])
    expect(start.stages.map((s) => s.state)).toEqual(['here', 'ahead', 'ahead', 'ahead', 'ahead', 'ahead'])
    for (const s of start.stages) expect(GOALS[s.id]).toBeTruthy()
    const l = { ...blankCourse(), placed: pro.units.filter((u) => u.section === 'A0').map((u) => u.id) }
    const later = roadmap(pro, l)
    expect(later.stages.slice(0, 2).map((s) => [s.state, s.lessonsLeft > 0])).toEqual([['done', false], ['here', true]])
    expect(later.lessonsLeft).toBe(start.lessonsLeft - start.stages[0].lessonsLeft)
    const all = roadmap(pro, { ...blankCourse(), placed: pro.units.map((u) => u.id) })
    expect([all.next, all.lessonsLeft]).toEqual([undefined, 0])
    for (const c of CODES) expect(roadmap(COURSES[c], blankCourse()).stages.filter((s) => s.state === 'here')).toHaveLength(1)
  })
  it('never sends someone back when units are added to a level they passed', () => {
    const a1 = pro.units.filter((u) => u.section === 'A1'), a0 = pro.units.filter((u) => u.section === 'A0')
    const before = { ...blankCourse(), placed: [...a0, ...a1].filter((u) => !['weather', 'calendar', 'body'].includes(u.id)).map((u) => u.id) }
    expect(nextLesson(before, pro.units)!.unit.id).toBe('weather')
    expect(nextLesson(catchUp(pro, before), pro.units)!.unit.section).toBe('A2')
    const middle = { ...blankCourse(), placed: a0.map((u) => u.id) }
    expect(catchUp(pro, middle)).toBe(middle)
  })
  it('adds up the last seven days only', () => {
    const e = (day: string, kind: 'game' | 'lesson', done = true) => ({ id: Math.random(), day, course: 'pro' as const, kind, key: 'x', title: 'x', right: 1, total: 1, seconds: 60, done })
    const w = weekReport({ ...blank(), days: { '2026-12-23': 9, '2026-12-24': 4, '2026-12-30': 6 }, log: [e('2026-12-23', 'game'), e('2026-12-24', 'lesson'), e('2026-12-30', 'game'), e('2026-12-30', 'lesson', false)] }, new Date(2026, 11, 30))
    expect([w.days.length, w.active, w.answers, w.seconds, w.lessons, w.games]).toEqual([7, 2, 10, 180, 1, 1])
  })
})

describe('Plus tools', () => {
  const pro = COURSES.pro, now = new Date(2026, 11, 30, 12), today = '2026-12-30'
  const items = pro.units.filter((u) => u.section === 'A1').slice(0, 3).flatMap((u) => u.items)
  const learned = () => {
    const l = blankCourse()
    items.forEach((i, n) => { l.cards[i.id] = { due: now.getTime() + (n % 9 - 3) * DAY, ivl: 1 + n % 6, reps: 2, ease: n % 5 ? 2.4 : 1.8, lapses: n % 5 ? 0 : 3 } as (typeof l.cards)[string] })
    return l
  }
  const state = (l = learned()) => ({ ...blank(), course: 'pro' as const, courses: { pro: l } })
  const entry = (kind: 'game' | 'lesson', key: string, more: Partial<Entry> = {}): Entry => ({ id: Math.random(), day: today, course: 'pro', kind, key, title: key, right: 1, total: 1, seconds: 60, done: true, ...more })

  it('keeps a free introduction in the exam and business courses only', () => {
    for (const c of CODES) COURSES[c].units.forEach((u, i) => expect(unitNeeds(COURSES[c], u).length, u.id).toBe(['ielts', 'toefl', 'work'].includes(c) && i >= 3 ? 1 : 0))
    expect(lessonNeeds(pro, pro.units[40]).every((n) => FEATURES[n].free === true)).toBe(true)
    for (const c of new Set(MOCKS.map((m) => m.course))) expect(MOCKS.filter((m) => m.course === c).map((m) => testNeeds(m).includes('tests.more'))).toEqual(MOCKS.filter((m) => m.course === c).map((_, i) => i > 0))
  })
  it('makes a plan that fits the time, gives a reason and ticks what was done', () => {
    for (const c of CODES) for (const minutes of MINUTES) for (const s of [blank(), state()]) {
      const t = makeTasks(COURSES[c], s, { days: [1], minutes }, true)
      expect(t.length).toBeGreaterThan(0)
      expect(t.reduce((n, x) => n + x.minutes, 0)).toBeLessThanOrEqual(minutes + 1)
      for (const x of t) expect(x.title && x.why).toBeTruthy()
    }
    const two = [0, 1].map(() => ({ kind: 'lesson' as const, minutes: 5, title: 'a', why: 'b' }))
    expect(doneTasks(two, [entry('lesson', 'x')], 'pro', today)).toEqual([true, false])
    expect(doneTasks(two, [entry('lesson', 'x', { day: '2026-12-29' }), entry('lesson', 'x', { done: false }), entry('lesson', 'x', { course: 'us' })], 'pro', today)).toEqual([false, false])
  })
  it('works out when the course ends', () => {
    const study = { days: [1, 2, 3, 4, 5], minutes: 20 }, f = forecast(pro, blank(), { ...study, target: '2027-01-06' }, now)
    expect([f.measured, f.perWeek, f.onTime, f.needed]).toEqual([false, 10, false, f.left])
    expect(forecast(pro, blank(), { ...study, target: '2036-01-01' }, now).onTime).toBe(true)
    const s = { ...blank(), log: Array.from({ length: 8 }, () => entry('lesson', 'x')) }
    expect(forecast(pro, s, study, now)).toMatchObject({ measured: true, perWeek: 4 })
    expect(forecast(pro, state({ ...blankCourse(), placed: pro.units.map((u) => u.id) }), study, now).left).toBe(0)
  })
  it('lets memory fade and picks the weakest first', () => {
    const c = { ...learned().cards[items[0].id], ivl: 4, due: now.getTime() }
    expect(memory(c, now.getTime())).toBeCloseTo(0.9)
    expect(memory(c, now.getTime() + 4 * DAY)).toBeCloseTo(0.81)
    const l = learned(), m = known(pro, l, now.getTime())
    expect(dueWeek(l, now).reduce((n, d) => n + d.count, 0)).toBe(m.filter((k) => k.card.due < new Date(2027, 0, 6).getTime()).length)
    const base: Choice = { from: 'all', kinds: 'both', unit: '', style: 'mixed', size: 15 }
    const order = choose(pro, l, base, now.getTime()).map((i) => memory(l.cards[i.id], now.getTime()))
    expect(order).toEqual([...order].sort((a, b) => a - b))
    for (const from of ['all', 'due', 'hard', 'fading'] as const) for (const style of ['mixed', 'choose', 'recall', 'listen'] as const) for (const sound of [true, false]) {
      const steps = smartSteps(pro, l, { ...base, from, style }, sound, now.getTime())
      expect(steps.length, from).toBeGreaterThan(0)
      expect(steps.length).toBeLessThanOrEqual(15)
      steps.forEach((x) => good(x, `${from} ${style}`))
    }
    expect(choose(pro, l, { ...base, from: 'mistakes' })).toEqual([])
    expect(choose(pro, l, { ...base, kinds: 'words', unit: items[0].unitId }).every((i) => i.kind !== 'sentence' && i.unitId === items[0].unitId)).toBe(true)
  })
  it('compares two periods and judges only with enough answers', () => {
    const l = { ...learned(), daily: { '2026-12-29': { vocabulary: [9, 10] as [number, number], grammar: [1, 2] as [number, number] }, '2026-12-20': { vocabulary: [5, 10] as [number, number] }, '2026-11-01': { vocabulary: [0, 50] as [number, number] } } }
    const r = report({ ...state(l), log: [entry('lesson', 'x'), entry('game', 'talk:topic'), entry('game', 'mix', { course: 'us' })], days: { [today]: 5 } }, pro, 7, now)
    expect(r.skills.find((x) => x.skill === 'vocabulary')).toMatchObject({ now: 0.9, before: 0.5 })
    expect(r.skills.find((x) => x.skill === 'grammar')).toMatchObject({ now: undefined, answers: 2 })
    expect([r.now.answers, r.now.seconds, r.calendar.length, r.calendar[83].answers]).toEqual([12, 120, 84, 5])
    expect(r.insights[0]).toContain('went up from 50% to 90%')
    expect(() => report(blank(), pro, 30, now)).not.toThrow()
  })
  it('keeps how each kind of test question went', () => {
    for (const m of MOCKS) {
      const answers = m.parts.map((p) => 'questions' in p ? { answers: p.questions.map((q) => rightAnswer(q)) } : {}), a = attemptOf(m, answers, 60, now)
      const total = m.parts.reduce((n, p) => n + ('questions' in p ? p.questions.length : 0), 0)
      expect(a.parts.reduce((n, p) => n + p.right, 0), m.id).toBe(total)
      expect(Object.values(a.types).reduce((n, [, t]) => n + t, 0)).toBe(total)
      expect(attemptOf(m, [], 60, now).blank).toBe(total)
      expect(testReport([a, attemptOf(m, [{ ranOut: true }], 60, now)], COURSES[m.course])).toMatchObject({ count: 2, late: 1, blank: total })
    }
  })
  it('measures speaking and silence', () => {
    const rate = 16000, talk = (from: number, to: number) => (t: number) => t >= from && t < to
    const make = (seconds: number, on: ((t: number) => boolean)[]) => Float32Array.from({ length: seconds * rate }, (_, i) => (on.some((f) => f(i / rate)) ? 0.3 : 0.001) * Math.sin(i / 8))
    const v = measure(make(10, [talk(1, 4), talk(4.3, 5), talk(7, 9)]), rate)!
    expect(v.speaking).toBeCloseTo(6, 0)
    expect(v.longest).toBeCloseTo(2, 0)
    expect([v.pauses, Math.round(v.begin)]).toEqual([1, 1])
    expect(measure(new Float32Array(rate * 3), rate)!.speaking).toBe(0)
    expect(talkAdvice(v, 60)[0]).toContain('6 of 60')
  })
  it('has complete speaking topics and work texts', () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length)
    for (const g of Object.keys(GROUPS)) expect(TOPICS.filter((t) => t.group === g).length).toBeGreaterThanOrEqual(8)
    for (const c of CODES) expect(GROUPS[GROUP_OF[c]]).toBeTruthy()
    for (const t of TOPICS) expect([t.points.length >= 3, t.phrases.length >= 3, t.follow.length, t.prep > 0, t.seconds > 0], t.id).toEqual([true, true, 2, true, true])
    expect(new Set(TOOLS.map((t) => t.id)).size).toBe(12)
    for (const t of TOOLS) {
      expect(new Set(t.text.match(/\{(\w+)\}/g)), t.id).toEqual(new Set(t.fields.map((f) => `{${f.id}}`)))
      expect(fill(t).some((p) => p.gap)).toBe(true)
      const full = fill(t, Object.fromEntries(t.fields.map((f) => [f.id, `${f.hint}.`])))
      expect(full.some((p) => p.gap)).toBe(false)
      expect(full.map((p) => p.text).join('')).not.toMatch(/\.\.|[{}[\]]/)
    }
  })
})

describe('secrets', () => {
  // Everything in this project is public. `npm run release` runs this first, so a secret stops the release.
  const SECRET = /AIza[\w-]{30}|\bsk-[\w-]{20}|\b[srp]k_live_\w+|rzp_(?:live|test)_\w+|\bgh[pousr]_\w{30}|github_pat_\w+|AKIA[0-9A-Z]{16}|xox[bp]-\w+|-----BEGIN [A-Z ]*PRIVATE KEY|PLUS\.[\w-]{30,}\.[\w-]{60,}|(?:api[_-]?key|secret|passw(?:or)?d|token)\w*["']?\s*[:=]\s*["'][^"'\s]{8,}/i
  it('knows a secret when it sees one', () => {
    for (const x of ['AI' + 'za' + 'x'.repeat(35), 'rzp_' + 'live_abc123', '-----BEGIN ' + 'PRIVATE KEY-----', 'api' + "Key: 'abcdef1234'"]) expect(SECRET.test(x), x).toBe(true)
    expect(SECRET.test(makeKey(newPair().privateKey, { id: 'a1', name: 'Asha', until: '2027-01-31' }))).toBe(true)
    expect(SECRET.test("const name = 'your-english-is-good'")).toBe(false)
  })
  it('never lets a secret into the project', () => {
    // What is there now and what the next `git add .` would take.
    const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { encoding: 'utf8', maxBuffer: 1e8 }).split('\0').filter((f) => f && existsSync(f))
    expect(files.length).toBeGreaterThan(50)
    expect(files.filter((f) => /\.(pem|key|pfx|p12|jks|keystore)$|(^|\/)\.env|keys-sold/.test(f))).toEqual([])
    // Only the file is named, so the secret does not end up in a log.
    expect(files.filter((f) => !/\.(png|webp|woff2|ico)$/.test(f) && SECRET.test(readFileSync(f, 'utf8')))).toEqual([])
  })
})

describe('notifications', () => {
  const now = new Date(2026, 11, 30, 12), today = '2026-12-30', pro = COURSES.pro
  const ids = (s: State, x = {}) => notices(s, pro, { now, ...x }).map((n) => n.id.split(':')[0])
  const base = (): State => ({ ...blank(), course: 'pro', courses: { pro: blankCourse() } })
  it('is empty for someone who has just begun', () => expect(ids(base())).toEqual([]))
  it('warns about a streak only while it can be lost, and celebrates round numbers', () => {
    expect(notices({ ...base(), days: { '2026-12-29': 4, '2026-12-28': 1 } }, pro, { now })[0].title).toBe('Keep your 2-day streak')
    expect(ids({ ...base(), days: { [today]: 1, '2026-12-29': 4 } })).toEqual([])
    expect(ids({ ...base(), days: { [today]: 1, '2026-12-29': 4, '2026-12-28': 1 } })).toEqual(['milestone'])
  })
  it('lists rewards until they are collected', () => {
    const s = { ...base(), days: { [today]: 20 } }
    expect(ids(s)).toEqual(['reward-answers'])
    expect(ids({ ...s, claimed: { [today]: ['answers'] } })).toEqual([])
  })
  it('follows the plan, on its days and only for those who have it', () => {
    const tasks = [0, 1].map(() => ({ kind: 'lesson' as const, minutes: 5, title: 'a', why: 'b' }))
    const s: State = { ...base(), study: { pro: { days: [3], minutes: 20, target: '2027-01-02', today: { day: today, tasks } } } }
    expect(notices(s, pro, { now }).map((n) => n.title)).toEqual(["2 tasks left in today's plan", '3 days until your date'])
    expect(ids(s, { plan: false })).toEqual([])
    expect(ids({ ...s, study: { pro: { days: [4], minutes: 20 } } })).toEqual([])
    expect(notices({ ...s, study: { pro: { days: [3], minutes: 20 } } }, pro, { now })[0].title).toContain('ready')
  })
  it('counts what is due and what went wrong in this course', () => {
    const l = blankCourse(), some = pro.units[8].items.slice(0, 6)
    for (const i of some) l.cards[i.id] = { due: now.getTime() - 1, ivl: 1, reps: 1, ease: 2.5, lapses: 0 } as (typeof l.cards)[string]
    l.mistakes = some.map((i) => ({ id: i.id, at: 1 }))
    const list = notices({ ...base(), courses: { pro: l } }, pro, { now })
    expect(list.map((n) => n.title)).toEqual(['6 words and sentences to review', '6 mistakes to fix'])
    for (const n of list) expect(['home', 'learn', 'games']).toContain(n.to)
  })
})

describe('calendar drawings', () => {
  it('has a movement for each drawing, and a style for each movement', () => {
    const css = readFileSync('app/styles/motion.css', 'utf8')
    expect(MOVES.length).toBe(GARDEN.length)
    for (const m of new Set(MOVES)) expect(css, m).toContain(`.move-${m} `)
  })
})
