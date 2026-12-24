import type { Item, Note, Unit } from '../engine/types'

const PICTURES = 'Aa 🍎 apple|Bb 🍌 banana|Cc 🐱 cat|Dd 🐶 dog|Ee 🥚 egg|Ff 🐟 fish|Gg 🍇 grapes|Hh 🏠 house|Ii 🍦 ice cream|Jj 👖 jeans|Kk 🔑 key|Ll 🦁 lion|Mm 🌙 moon|Nn 👃 nose|Oo 🍊 orange|Pp 🍕 pizza|Qq ❓ question|Rr 🐰 rabbit|Ss 🌞 sun|Tt 🌳 tree|Uu ☔ umbrella|Vv 🎻 violin|Ww ⌚ watch|Xx ❌ X mark|Yy 💛 yellow heart|Zz 🦓 zebra'
const TEAMS = 'sh 🚢 ship|ch 🍫 chocolate|th 👍 thumb|ph 📞 phone|wh 🐋 whale|ng 💍 ring|ck 🦆 duck|kn 🔪 knife|ee 🐝 bee|oo 👢 boot|ai 🚆 train|oa ⛵ boat|ar 🚗 car|ow 🐮 cow'

function make(id: string, title: string, head: string, goal: string, notes: Note[], groups: string[]): Unit {
  const rows = groups.map((g) => g.split('|').map((x): Item => {
    const at = x.indexOf(' ')
    return { id: `pro:l:${x.slice(0, at)}`, kind: 'letter', s: x.slice(0, at), en: x.slice(at + 1), unitId: id }
  }))
  const items = rows.flat()
  return {
    id, section: 'A0', title, head, goal, items, words: [], sentences: [], notes,
    lessons: [
      ...rows.map((r, i) => ({ id: `${id}.${i + 1}`, unitId: id, kind: 'letters' as const, title: `${r[0].s} to ${r[r.length - 1].s}`, items: r })),
      { id: `${id}.check`, unitId: id, kind: 'check' as const, title: 'Unit check', items },
    ],
  }
}
const cut = (s: string, ...at: number[]) => { const a = s.split('|'); return at.map((x, i) => a.slice(x, at[i + 1]).join('|')) }
const abc = cut(PICTURES, 0, 7, 13, 20), teams = cut(TEAMS, 0, 7)

export const LETTER_UNITS: Unit[] = [
  make('abc1', 'Letters A to M', 'Aa', 'Read and write the first 13 letters', [
    { title: 'Big and small letters', body: 'English has 26 letters. Each has a big form and a small form: A and a.\nUse a big letter to start a sentence, for names and for the word I.\nFive letters are vowels: a, e, i, o, u. Every word needs a vowel sound.' },
  ], abc.slice(0, 2)),
  make('abc2', 'Letters N to Z', 'Nn', 'Read and write the last 13 letters', [
    { title: 'Letters on the lines', body: 'Small letters like n and o sit between the two blue lines.\nTall letters like t and h reach up to the red line.\nLetters like p, q and y hang down below.' },
  ], abc.slice(2)),
  make('teams', 'Letters that work together', 'sh', 'Read pairs of letters that make one sound', [
    { title: 'Two letters, one sound', body: 'Some letters join to make a new sound. S and h make sh, as in ship.\nIn some pairs one letter is silent. In knife you do not hear the k.\nThat is why English spelling and sound do not always match. Learn the word with its sound.' },
  ], teams),
]
