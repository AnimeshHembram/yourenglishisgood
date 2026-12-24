import type { Item } from './types'

export type Verdict = 'correct' | 'close' | 'wrong'

/** Compare answers without caring about capitals, punctuation, hyphens or curly quotes. */
export function normalize(text: string): string {
  return text.replace(/[.,?!'"\u2018\u2019\u201c\u201d:;]/g, '').replace(/[-\u2013]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase()
}
export function distance(a: string, b: string): number {
  const x = [...a], y = [...b]
  let row = y.map((_, i) => i + 1)
  row.unshift(0)
  for (let i = 1; i <= x.length; i++) {
    const next = [i]
    for (let j = 1; j <= y.length; j++)
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1))
    row = next
  }
  return row[y.length]
}
export function checkTyped(answer: string, item: Item): Verdict {
  const got = normalize(answer)
  if (!got) return 'wrong'
  if ([item.s, ...(item.alts ?? [])].map(normalize).includes(got)) return 'correct'
  return normalize(item.s).length > 3 && distance(got, normalize(item.s)) === 1 ? 'close' : 'wrong'
}
/** Cut a sentence into tiles. The first word loses its capital so it does not give the order away. */
export function tokens(sentence: string): string[] {
  return sentence.replace(/[.,?!]/g, '').split(' ').filter(Boolean).map((w, i) => (i === 0 && !/^I('|$)/.test(w) ? w[0].toLowerCase() + w.slice(1) : w))
}
export function checkOrder(tiles: string[], item: Item): boolean {
  const got = normalize(tiles.join(' '))
  return [item.s, ...(item.alts ?? [])].some((a) => normalize(a) === got)
}
/** Cut a word into tiles: single letters when short, small groups when long. */
export function pieces(word: string): string[] {
  if (word.length <= 7) return [...word]
  const out: string[] = []
  for (let i = 0; i < word.length; ) { const left = word.length - i; const n = left === 3 ? 3 : 2; out.push(word.slice(i, i + n)); i += n }
  return out
}
