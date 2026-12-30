import type { Item, Note, Unit } from '../core/types'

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

/** What the picture words mean, for writing them down. `word|meaning|Hindi` */
const MEANINGS = new Map(`X mark|the sign for a wrong answer|गलत का निशान
yellow heart|a yellow shape that means love|पीला दिल
apple|a round fruit that can be red or green|सेब
banana|a long yellow fruit|केला
cat|a small animal that says meow|बिल्ली
dog|an animal that barks and lives with people|कुत्ता
egg|a hen lays this, and we cook it|अंडा
fish|an animal that lives in water|मछली
grapes|small round fruits that grow together|अंगूर
house|a building where a family lives|घर
ice cream|a cold, sweet food|आइसक्रीम
jeans|strong blue trousers|जींस
key|you open a lock with this|चाबी
lion|a big wild animal, king of the jungle|शेर
moon|you see it in the sky at night|चाँद
nose|you smell with this|नाक
orange|a round, juicy fruit with thick skin|संतरा
pizza|a flat, round food with cheese on top|पिज़्ज़ा
question|you ask this when you want to know something|सवाल
rabbit|a small animal with long ears|खरगोश
sun|it gives us light in the day|सूरज
tree|a tall plant with leaves|पेड़
umbrella|it keeps you dry in the rain|छाता
violin|a musical instrument with four strings|वायलिन
watch|a small clock on your arm|घड़ी
zebra|an animal with black and white stripes|ज़ेबरा
ship|a very big boat|जहाज़
chocolate|a sweet brown food|चॉकलेट
thumb|the short, thick finger|अंगूठा
phone|you call people with this|फ़ोन
whale|the biggest animal in the sea|व्हेल
ring|you wear this on your finger|अंगूठी
duck|a bird that swims and says quack|बत्तख
knife|you cut food with this|चाकू
bee|a small insect that makes honey|मधुमक्खी
boot|a strong shoe that covers your ankle|जूता
train|it carries many people on rails|रेलगाड़ी
boat|it carries people on water|नाव
car|it has four wheels and a driver|कार
cow|a farm animal that gives milk|गाय`.split('\n').map((l) => { const [w, en, hi] = l.split('|'); return [w, { en, hi }] as const }))
/** The word on a letter's card, such as apple for Aa. It is remembered as practice of that letter. */
export function letterWord(i: Item): Item {
  const at = i.en.indexOf(' '), s = i.en.slice(at + 1), m = MEANINGS.get(s)
  return { ...i, kind: 'word', s, en: `${i.en.slice(0, at)} ${m?.en ?? ''}`.trim(), hi: m?.hi }
}
