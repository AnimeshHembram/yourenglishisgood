import type { Item, TestQuestion } from './types'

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
  // Please can go first, last or in the middle.
  const plain = (t: string) => normalize(t).split(' ').filter((w) => w !== 'please').join(' ')
  const got = plain(tiles.join(' '))
  return [item.s, ...(item.alts ?? [])].some((a) => plain(a) === got)
}
/** Cut a long text into pieces a voice can finish. Chrome goes silent after about 15 seconds of one piece. */
export function spokenParts(text: string, max: number): string[] {
  const out: string[] = []
  let now = ''
  const add = (bit: string) => { if (now && now.length + bit.length > max) { out.push(now.trim()); now = '' } now += bit }
  for (const line of text.match(/[^.!?]+[.!?]*["')\]]*\s*|[.!?]+\s*/g) ?? [])
    if (line.length <= max) add(line)
    else for (const word of line.match(/\S+\s*/g) ?? []) { add(word); if (now.length > max / 2 && /[,;:]\s*$/.test(word)) { out.push(now.trim()); now = '' } }
  if (now.trim()) out.push(now.trim())
  return out
}
export const rightAnswer = (q: TestQuestion) => q.options?.[0] ?? q.typed?.[0] ?? q.build!.join(' ')
/** 5:40pm is 5:40 pm, and £4.00 is £4. */
const figures = (t: string) => normalize(t.replace(/([£$€])\s+/g, '$1').replace(/(\d)\.00(?!\d)/g, '$1')).replace(/(\d)(am|pm)\b/g, '$1 $2')
export function isRight(q: TestQuestion, mine: string | undefined): boolean {
  if (!mine) return false
  if (q.options) return mine === q.options[0]
  return (q.typed ?? [q.build!.join(' '), ...(q.also ?? [])]).some((a) => figures(a) === figures(mine))
}
/** Cut a word into tiles: single letters when short, small groups when long. */
export function pieces(word: string): string[] {
  if (word.length <= 7) return [...word]
  const out: string[] = []
  for (let i = 0; i < word.length; ) { const left = word.length - i; const n = left === 3 ? 3 : 2; out.push(word.slice(i, i + n)); i += n }
  return out
}

const SHORT: [RegExp, string][] = [[/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\blet's\b/g, 'let us'], [/n't\b/g, ' not'], [/\b(i)'m\b/g, '$1 am'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'], [/\b(it|that|he|she|what|where|who|there|here|how)'s\b/g, '$1 is']]
/** Words for comparing a dictation: "I'm" and "I am" sound right either way. */
export const heardWords = (text: string) => normalize(SHORT.reduce((t, [a, b]) => t.replace(a, b), text.toLowerCase().replace(/[\u2018\u2019]/g, "'"))).split(' ').filter(Boolean)
/** Marks each word of the sentence as typed or missed, and counts words that do not belong. */
export function checkDictation(answer: string, item: Item): { ok: boolean; slip?: string; missed: string[]; extra: number } {
  const got = heardWords(answer)
  const results = [item.s, ...(item.alts ?? [])].map((right) => {
    const want = heardWords(right)
    // The longest run of words in common, in order.
    const t = Array.from({ length: want.length + 1 }, () => new Array<number>(got.length + 1).fill(0))
    const near = (a: string, b: string) => a === b || (a.length > 3 && distance(a, b) === 1)
    for (let i = want.length - 1; i >= 0; i--) for (let j = got.length - 1; j >= 0; j--)
      t[i][j] = near(want[i], got[j]) ? 1 + t[i + 1][j + 1] : Math.max(t[i + 1][j], t[i][j + 1])
    const missed: string[] = [], slips: string[] = []
    let i = 0, j = 0
    while (i < want.length) {
      if (j < got.length && near(want[i], got[j])) { if (want[i] !== got[j]) slips.push(want[i]); i++; j++ }
      else if (j < got.length && t[i][j + 1] >= t[i + 1][j]) j++
      else missed.push(want[i++])
    }
    const extra = got.length - (want.length - missed.length)
    // One small spelling slip is not a listening mistake.
    return { ok: !missed.length && !extra && slips.length < 2, slip: slips[0], missed: [...missed, ...(slips.length > 1 ? slips : [])], extra }
  })
  return results.find((r) => r.ok) ?? results[0]
}

const IRREGULAR = 'be am is are was were been being|have has had having|do does did done doing|go goes went gone|make made|take took taken|get got gotten|give gave given|see saw seen|come came|say said|tell told|think thought|know knew known|find found|leave left|feel felt|bring brought|buy bought|begin began begun|write wrote written|speak spoke spoken|read|eat ate eaten|drink drank drunk|sleep slept|run ran|sit sat|stand stood|teach taught|meet met|pay paid|send sent|spend spent|build built|lose lost|win won|hold held|keep kept|hear heard|choose chose chosen|break broke broken|drive drove driven|fly flew flown|wear wore worn|sell sold|catch caught|draw drew drawn|grow grew grown|fall fell fallen|rise rose risen|lead led|mean meant|understand understood|become became|forget forgot forgotten|swim swam swum|sing sang sung|wake woke woken|throw threw thrown|seek sought|strike struck|cut|put|set|let|cost|hit|shut|man men|woman women|child children|foot feet|tooth teeth|person people|good better best|bad worse worst|far further farther|knife knives|life lives|wife wives|leaf leaves|half halves|shelf shelves|mouse mice'.split('|').map((g) => g.split(' '))
const STOP = new Set(['a', 'an', 'the', 'to', 'of', 'something', 'someone', 'someones', 'somebody', 'your', 'my', 'one', 'ones', 'oneself', 'sth'])
function sameWord(word: string, typed: string): boolean {
  if (word === typed || IRREGULAR.some((g) => g.includes(word) && g.includes(typed))) return true
  const stem = word.replace(/(e|y)$/, '')
  // Regular endings only: walk, walks, walked, walking, study, studies, stop, stopped.
  return stem.length > 1 && typed.startsWith(stem) && /^(.)?(e|y|s|es|ies|ied|ed|d|ing|er|est|ier|iest|ly|ily|'s)?$/.test(typed.slice(stem.length)) && (typed.slice(stem.length).length < 2 || /(s|d|ing|er|est|ly)$/.test(typed))
}
/** True when the text uses the word or phrase, in any usual form. */
export function usesWord(text: string, word: string): boolean {
  const have = normalize(text).split(' '), want = normalize(word).split(' ')
  const need = want.filter((w) => !STOP.has(w))
  return (need.length ? need : want).every((w) => have.some((h) => sameWord(w, h)))
}
/** What an app can honestly check in a learner's own sentence. It does not judge the grammar. */
export function sentencePoints(text: string, item: Item, least: number): { label: string; ok: boolean }[] {
  const t = text.trim(), words = t.split(/\s+/).filter((w) => /[a-z]/i.test(w))
  return [
    { label: `Uses "${item.s}"`, ok: [item.s, ...(item.alts ?? [])].some((w) => usesWord(t, w)) },
    { label: `Has ${least} words or more`, ok: words.length >= least },
    { label: 'Starts with a capital letter', ok: /^["'\u2018\u201c]?[A-Z0-9]/.test(t) && !/(^|\s)i(?=[\s',.!?\u2019]|$)/.test(t) },
    { label: 'Ends with . ! or ?', ok: /[.!?]["'\u2019\u201d]?$/.test(t) },
  ]
}

/** Pieces short enough to remember while writing. They end where a reader would pause. */
export function dictationParts(text: string): string[] {
  const out: string[] = []
  for (const sentence of text.match(/[^.!?]+[.!?]+/g) ?? [text]) {
    const words = sentence.trim().split(/\s+/)
    let now: string[] = []
    words.forEach((w, i) => {
      now.push(w)
      const left = words.length - i - 1
      const pause = (now.length > 3 && /[,;:]$/.test(w)) || (now.length > 4 && /^(and|but|or|because|that|which|who|when|while|if|so|as|than|until|before|after|since|although|to|for|from|with|in|on|at|of|by)$/i.test(words[i + 1] ?? ''))
      if (left > 2 && (pause || now.length > 8)) { out.push(now.join(' ')); now = [] }
    })
    if (now.length) out.push(now.join(' '))
  }
  return out
}
export interface PassageWord { text: string; mark: 'right' | 'slip' | 'missed' }
/** Compares a written paragraph with the spoken one, word by word. A small spelling slip counts as half. */
export function checkPassage(answer: string, text: string): { words: PassageWord[]; right: number; extra: number; score: number } {
  const got = heardWords(answer)
  const shown = text.split(/\s+/).filter(Boolean), forms = shown.map(heardWords)
  const want = forms.flatMap((f, at) => f.map((w) => ({ w, at })))
  const worth = (a: string, b: string) => (a === b ? 2 : a.length > 3 && distance(a, b) === 1 ? 1 : 0)
  const t = Array.from({ length: want.length + 1 }, () => new Array<number>(got.length + 1).fill(0))
  for (let i = want.length - 1; i >= 0; i--) for (let j = got.length - 1; j >= 0; j--) {
    const v = worth(want[i].w, got[j])
    t[i][j] = Math.max(t[i + 1][j], t[i][j + 1], v ? v + t[i + 1][j + 1] : 0)
  }
  const marks = shown.map((): PassageWord['mark'] => 'right')
  let i = 0, j = 0, used = 0
  while (i < want.length) {
    const v = j < got.length ? worth(want[i].w, got[j]) : 0
    if (v && t[i][j] === v + t[i + 1][j + 1]) { if (v === 1 && marks[want[i].at] === 'right') marks[want[i].at] = 'slip'; i++; j++; used++ }
    else if (j < got.length && t[i][j] === t[i][j + 1]) j++
    else marks[want[i++].at] = 'missed'
  }
  const right = marks.filter((m) => m === 'right').length, slips = marks.filter((m) => m === 'slip').length, extra = got.length - used
  return { words: shown.map((w, k) => ({ text: w, mark: marks[k] })), right, extra, score: (right + slips / 2) / Math.max(1, shown.length + extra) }
}
