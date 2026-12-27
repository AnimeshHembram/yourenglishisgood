import type { CourseCode, Item, Unit } from './types'

/** Reads a course .txt file. The format is described in docs/EDITING-LESSONS.md. */
export function parseCourse(text: string, code: CourseCode): Unit[] {
  const units: Unit[] = []
  let unit: Unit | undefined
  let mode: 'items' | 'note' | 'dialogue' | 'reading' = 'items'
  let last: Item | undefined
  const fail = (n: number, why: string): never => { throw new Error(`${code}.txt line ${n}: ${why}`) }
  const split = (body: string, n: number): [string, string] => {
    const eq = body.indexOf(' = ')
    return eq < 0 ? fail(n, 'expected "English = meaning"') : [body.slice(0, eq).trim(), body.slice(eq + 3).trim()]
  }
  const item = (body: string, kind: 'word' | 'sentence', n: number): Item => {
    const [left, right] = split(body, n)
    const [en, ...rest] = right.split(' ; ')
    const said = rest.join(' ; ').match(/^(.*?)\bsay: (\S+)\s*(.*)$/)
    const note = (said ? `${said[1]} ${said[3]}` : rest.join(' ; ')).trim()
    const g = left.match(/^(.*?)\[(.+?)\](.*)$/)
    const options = g?.[2].split('|')
    if (kind === 'sentence' && (!options || options.length < 2)) fail(n, 'a sentence needs one [right|wrong|wrong] choice')
    const s = g ? g[1] + options![0] + g[3] : left
    return {
      id: `${code}:${kind[0]}:${s}`, kind, s, en: en.trim(), unitId: unit!.id,
      ...(note && { note }), ...(said && { say: said[2].replace(/\.$/, '') }),
      ...(g && { gap: { before: g[1], after: g[3], options: options! } }),
    }
  }
  text.split(/\r?\n/).forEach((raw, i) => {
    const n = i + 1
    const line = raw.trim()
    if (!line) return
    if (line.startsWith('== ')) {
      const [id, section, title, head, goal] = line.slice(3).split('|').map((x) => x.trim())
      if (!goal) fail(n, 'a unit needs id | section | title | headword | goal')
      unit = { id, section, title, head, goal, items: [], words: [], sentences: [], notes: [], lessons: [] }
      units.push(unit)
      mode = 'items'
      return
    }
    if (!unit) return fail(n, 'text before the first unit')
    const mark = line.slice(0, 2)
    const body = line.slice(2)
    if (mark === '+ ') { last = item(body, 'word', n); unit.words.push(last); mode = 'items'; return }
    if (mark === '> ') { last = item(body, 'sentence', n); unit.sentences.push(last); mode = 'items'; return }
    if (mark === '~ ') { if (last) (last.alts ??= []).push(body); return }
    if (mark === '! ') { unit.notes.push({ title: body, body: '' }); mode = 'note'; return }
    if (mark === '@ ') { unit.dialogue = { title: body, lines: [] }; mode = 'dialogue'; return }
    if (mark === '# ') { unit.reading = { title: body, lines: [], questions: [] }; mode = 'reading'; return }
    if (mode === 'dialogue' && mark === '- ') { unit.dialogue!.lines.push({ me: false, text: body }); return }
    if (mode === 'dialogue' && mark === '* ') {
      const [left, cue] = split(body, n)
      const [right, ...wrong] = left.split(' | ')
      if (!wrong.length) fail(n, 'your line needs wrong choices too')
      unit.dialogue!.lines.push({ me: true, text: right, cue, wrong })
      return
    }
    if (mode === 'reading' && mark === '- ') { unit.reading!.lines.push(body); return }
    if (mode === 'reading' && mark === '? ') {
      const [q, options] = split(body, n)
      unit.reading!.questions.push({ q, options: options.split(' | ') })
      return
    }
    if (mode === 'note') {
      const note = unit.notes[unit.notes.length - 1]
      note.body = note.body ? `${note.body}\n${line}` : line
      return
    }
    fail(n, `cannot read "${line}"`)
  })
  for (const u of units) u.items = [...u.words, ...u.sentences]
  return units
}
