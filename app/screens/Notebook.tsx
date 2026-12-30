import { useMemo, useState } from 'react'
import type { PageProps } from '../app-types'
import { Hindi } from '../components/Hindi'
import { Icon } from '../components/Icon'
import { Play } from '../components/Sound'
import { normalize } from '../core/check'
import { canBuild, ex, sample, shuffle } from '../core/exercises'
import { courseState, dropSentence, holdOf, lessonDone, unitDone, useStore, type Hold } from '../core/store'
import type { Item, Unit } from '../core/types'

type Tab = 'words' | 'sentences' | 'grammar' | 'mine'
const TABS: [Tab, string][] = [['words', 'Words'], ['sentences', 'Sentences'], ['grammar', 'Grammar'], ['mine', 'My sentences']]
const HOLD: Record<Hold, string> = { new: 'Not learned yet', learning: 'Learning', known: 'Known' }
const PAGE = 40

/** Everything learned so far, to look up again. Searching looks through the whole course. */
export function Notebook({ course, start }: PageProps) {
  const l = courseState(useStore())
  const [tab, setTab] = useState<Tab>('words')
  const [find, setFind] = useState('')
  const [all, setAll] = useState(false)
  const [shown, setShown] = useState(PAGE)
  const look = normalize(find)
  const wide = all || !!look
  const has = (...text: (string | undefined)[]) => !look || text.some((t) => t && normalize(t).includes(look))

  const items = useMemo(() => course.units.flatMap((u) => u.items), [course])
  const list = tab === 'words' || tab === 'sentences' ? items.filter((i) => (tab === 'words' ? i.kind !== 'sentence' : i.kind === 'sentence') && (wide || l.cards[i.id]) && has(i.s, i.en, i.hi)) : []
  const read = (u: Unit) => unitDone(l, u) || u.lessons.some((x) => x.kind === 'sentences' && lessonDone(l, x))
  const notes = tab === 'grammar' ? course.units.filter((u) => wide || read(u)).flatMap((u) => u.notes.map((note) => ({ note, unit: u }))).filter(({ note }) => has(note.title, note.body)) : []
  const mine = tab === 'mine' ? [...l.mine].reverse().filter((m) => has(m.word, m.text)) : []
  const count = list.length + notes.length + mine.length
  const pick = (t: Tab) => { setTab(t); setShown(PAGE) }
  const drill = (unit: Unit, title: string) => start(['practice'], () => ({ title, game: 'skill:grammar', steps: shuffle([...unit.sentences.map(ex.missing), ...sample(unit.sentences.filter(canBuild), 4).map(ex.build)]) }))

  return (
    <section className="notebook" aria-label="Notebook">
      <div className="nb-tabs" role="group" aria-label="Show">{TABS.map(([id, name]) => <button key={id} aria-pressed={tab === id} onClick={() => pick(id)}>{name}</button>)}</div>
      <div className="nb-find">
        <input type="search" value={find} onChange={(e) => { setFind(e.target.value); setShown(PAGE) }} placeholder="Search" aria-label="Search the notebook" />
        {tab !== 'mine' && <label><input type="checkbox" checked={all} onChange={(e) => { setAll(e.target.checked); setShown(PAGE) }} /> Whole course</label>}
      </div>
      <p className="sr" role="status">{count} found</p>
      {list.length > 0 && <ul className="nb-list">{list.slice(0, shown).map((i) => <Entry key={i.id} item={i} hold={holdOf(l.cards[i.id])} />)}</ul>}
      {notes.slice(0, shown).map(({ note, unit }) => (
        <details key={unit.id + note.title} className="nb-note" open={!!look && notes.length < 4}>
          <summary>{note.title}<small>{unit.title}</small></summary>
          {note.body.split('\n').map((line) => <p key={line}>{line}</p>)}<Hindi>{note.hi}</Hindi>
          {unit.sentences.length > 0 && <button onClick={() => drill(unit, note.title)}>Practise this</button>}
        </details>
      ))}
      {mine.length > 0 && <ul className="nb-list">{mine.slice(0, shown).map((m) => (
        <li key={m.at}><Play text={m.text} /><div><b className="english">{m.text}</b><span>Your sentence with "{m.word}"</span></div><button className="round" aria-label={`Remove: ${m.text}`} onClick={() => dropSentence(m.at)}><Icon name="close" /></button></li>
      ))}</ul>}
      {count > shown && <button onClick={() => setShown(shown + PAGE)}>Show more</button>}
      {!count && <p className="nb-empty">{look ? `Nothing found for "${find.trim()}".` : tab === 'mine' ? 'Sentences you write in "Use it" lessons are kept here.' : tab === 'grammar' ? 'Grammar notes appear here after you finish their lesson.' : 'What you learn in lessons is kept here, so you can look it up again.'}</p>}
    </section>
  )
}
function Entry({ item, hold }: { item: Item; hold: Hold }) {
  const letter = item.kind === 'letter'
  return (
    <li>
      <Play text={letter ? item.en.slice(item.en.indexOf(' ') + 1) : item.s} />
      <div><b className="english">{item.s}</b><span>{item.en}</span><Hindi>{item.hi}</Hindi>{(item.say || item.note) && <small>{item.say && `Say it: ${item.say}. `}{item.note}</small>}</div>
      <small className={`nb-hold ${hold}`}>{HOLD[hold]}</small>
    </li>
  )
}
