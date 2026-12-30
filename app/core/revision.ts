import { allItems } from '../content'
import { canBuild, canDictate, ex, shuffle } from './exercises'
import { DAY, type Card } from './srs'
import { dayKey, type CourseState } from './store'
import type { Course, Exercise, Item } from './types'

/** How likely it is that something is still remembered, from 0 to 1. It is 90% on the day it is due, and falls from there. */
export function memory(c: Card, now = Date.now()): number {
  if (!c.ivl) return 0.4
  const since = Math.max(0, now - (c.due - c.ivl * DAY)) / DAY
  return Math.pow(0.9, since / c.ivl)
}
export const isHard = (c: Card) => c.lapses >= 2 || c.ease < 1.95
export interface Known { item: Item; card: Card; memory: number }
export function known(course: Course, l: CourseState, now = Date.now()): Known[] {
  const all = allItems(course.code)
  return Object.entries(l.cards).flatMap(([id, card]) => { const item = all.get(id); return item ? [{ item, card, memory: memory(card, now) }] : [] })
}
/** How many things come back on each of the next seven days. Everything that is late counts for today. */
export function dueWeek(l: CourseState, today = new Date()): { date: Date; count: number }[] {
  const days = Array.from({ length: 7 }, (_, i) => ({ date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + i), count: 0 }))
  const at = new Map(days.map((d, i) => [dayKey(d.date), i]))
  for (const c of Object.values(l.cards)) { const i = c.due <= today.getTime() ? 0 : at.get(dayKey(new Date(c.due))); if (i !== undefined) days[i].count++ }
  return days
}
export type From = 'fading' | 'due' | 'hard' | 'mistakes' | 'all'
export type Style = 'mixed' | 'choose' | 'recall' | 'listen'
export interface Choice { from: From; kinds: 'both' | 'words' | 'sentences'; unit: string; style: Style; size: number }

/** Everything the choice covers, the weakest memory first. */
export function choose(course: Course, l: CourseState, c: Choice, now = Date.now()): Item[] {
  const wrong = new Set(l.mistakes.map((m) => m.id))
  return known(course, l, now)
    .filter((k) => c.from === 'due' ? k.card.due <= now : c.from === 'fading' ? k.memory < 0.95 : c.from === 'hard' ? isHard(k.card) : c.from === 'mistakes' ? wrong.has(k.item.id) : true)
    .filter((k) => c.kinds === 'both' || (c.kinds === 'sentences') === (k.item.kind === 'sentence'))
    .filter((k) => !c.unit || k.item.unitId === c.unit)
    .sort((a, b) => a.memory - b.memory).map((k) => k.item)
}
/** Neighbours come from different units where possible, because mixing topics makes them stick better. */
export function spread(items: Item[]): Item[] {
  const groups = new Map<string, Item[]>()
  for (const i of items) groups.set(i.unitId, [...(groups.get(i.unitId) ?? []), i])
  const out: Item[] = []
  while (out.length < items.length) for (const g of groups.values()) { const x = g.shift(); if (x) out.push(x) }
  return out
}
export function smartSteps(course: Course, l: CourseState, c: Choice, sound: boolean, now = Date.now()): Exercise[] {
  const every = [...allItems(course.code).values()]
  const alike = (i: Item) => every.filter((x) => x.kind === i.kind)
  const easy = (i: Item): Exercise => i.kind === 'sentence' ? ex.missing(i) : ex.read(i, alike(i))
  const hard = (i: Item): Exercise => i.kind === 'letter' ? ex.recall(i, alike(i)) : i.kind === 'word' ? ex.type(i) : canBuild(i) ? ex.build(i) : ex.missing(i)
  const heard = (i: Item): Exercise => i.kind === 'letter' ? ex.listen(i, alike(i)) : i.kind === 'word' ? ex.spell(i) : canDictate(i) ? ex.dictation(i) : ex.listen(i, alike(i))
  const picked = spread(choose(course, l, c, now).slice(0, c.size))
  return picked.map((i) => {
    if (c.style === 'choose') return easy(i)
    if (c.style === 'recall') return hard(i)
    if (c.style === 'listen' && sound) return heard(i)
    // A strong memory gets the harder question, a weak one gets help first.
    const strong = memory(l.cards[i.id], now) > 0.8
    return strong ? shuffle(sound ? [hard, heard] : [hard])[0](i) : shuffle([easy, (x: Item) => (x.kind === 'sentence' ? ex.missing(x) : ex.recall(x, alike(x)))])[0](i)
  })
}
