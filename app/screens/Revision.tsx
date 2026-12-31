import { useMemo, useState } from 'react'
import type { PageProps } from '../app-types'
import { BackTo, PlusOnly } from '../components/PlusOnly'
import { Play } from '../components/Sound'
import { choose, dueWeek, isHard, known, smartSteps, type Choice, type From, type Style } from '../core/revision'
import { courseState, get, useStore } from '../core/store'
import { canPlay, useVoices } from '../core/voice'

const FROM: [From, string, string][] = [['fading', 'Fading', 'Before you forget them'], ['due', 'Ready now', 'Due for review'], ['hard', 'Hardest', 'Forgotten again and again'], ['mistakes', 'Mistakes', 'Not fixed yet'], ['all', 'Everything', 'All you have learned']]
const STYLE: [Style, string][] = [['mixed', 'Fits your memory'], ['choose', 'Choose answers'], ['recall', 'Type and build'], ['listen', 'Listen and write']]

export function Revision(p: PageProps) {
  return <section className="tool" aria-label="Smart revision"><BackTo to="learn" name="Lessons" /><h2 className="tool-name">Smart revision</h2>
    <PlusOnly need="plus.revision" about="See which words are fading, what comes back this week and what you forget most. Then build a round from exactly those."><Inner {...p} /></PlusOnly></section>
}
function Inner({ course, start }: PageProps) {
  const l = courseState(useStore())
  useVoices()
  const sound = canPlay()
  const all = useMemo(() => known(course, l), [course, l])
  const [c, setC] = useState<Choice>({ from: 'fading', kinds: 'both', unit: '', style: 'mixed', size: 15 })
  const put = (x: Partial<Choice>) => setC({ ...c, ...x })
  if (all.length < 5) return <p className="empty-note">Learn a few words first. After {5 - all.length} more, this page shows how well you remember them. <a href="#/learn">Go to lessons</a></p>
  const strong = all.filter((k) => k.memory >= 0.9).length, weak = all.filter((k) => k.memory < 0.7).length, mid = all.length - strong - weak
  const week = dueWeek(l), top = Math.max(1, ...week.map((d) => d.count))
  const hard = all.filter((k) => isHard(k.card)).sort((a, b) => b.card.lapses - a.card.lapses).slice(0, 8)
  const units = course.units.filter((u) => u.items.some((i) => l.cards[i.id]))
  const n = choose(course, l, c).length, size = Math.min(c.size, n)
  return <>
    <div className="panel"><h2>Your memory now</h2>
      <div className="mem" role="img" aria-label={`${strong} strong, ${mid} fading, ${weak} weak`}>{([['strong', strong], ['mid', mid], ['weak', weak]] as const).map(([k, x]) => x > 0 && <i key={k} className={k} style={{ flexGrow: x }} />)}</div>
      <dl className="mem-key"><div><dt><i className="strong" />Strong</dt><dd>{strong}</dd></div><div><dt><i className="mid" />Fading</dt><dd>{mid}</dd></div><div><dt><i className="weak" />Weak</dt><dd>{weak}</dd></div></dl>
      <p className="quiet">An estimate from when you last saw each word and how often you got it right.</p></div>
    <div className="panel"><h2>Coming back this week</h2>
      <ol className="bars">{week.map(({ date, count }, i) => <li key={i}><b>{count}</b><span className="col" aria-hidden="true"><i style={{ height: `${(count / top) * 100}%` }} /></span><small>{i ? date.toLocaleDateString('en', { weekday: 'short' }) : 'Today'}</small></li>)}</ol></div>
    <form className="panel" onSubmit={(e) => { e.preventDefault(); start(['plus.revision'], () => ({ title: 'Smart revision', game: 'smart', steps: smartSteps(course, courseState(get()), c, canPlay()) })) }}>
      <h2>Build a round</h2>
      <fieldset><legend>What?</legend><div className="opts wide">{FROM.map(([id, name, about]) => <label key={id}><input type="radio" name="from" checked={c.from === id} onChange={() => put({ from: id })} /><span><b>{name}</b><small>{about}</small></span></label>)}</div></fieldset>
      <fieldset><legend>How?</legend><div className="opts">{STYLE.filter(([id]) => sound || id !== 'listen').map(([id, name]) => <label key={id}><input type="radio" name="style" checked={c.style === id} onChange={() => put({ style: id })} /><span>{name}</span></label>)}</div></fieldset>
      <div className="picks">
        <label>Kind<select value={c.kinds} onChange={(e) => put({ kinds: e.target.value as Choice['kinds'] })}><option value="both">Words and sentences</option><option value="words">Words</option><option value="sentences">Sentences</option></select></label>
        <label>Unit<select value={c.unit} onChange={(e) => put({ unit: e.target.value })}><option value="">All units</option>{units.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}</select></label>
        <label>Questions<select value={c.size} onChange={(e) => put({ size: Number(e.target.value) })}>{[10, 15, 25, 40].map((x) => <option key={x} value={x}>{x}</option>)}</select></label>
      </div>
      <p role="status">{n ? `${n} ${n === 1 ? 'thing fits' : 'things fit'}. The weakest come first.` : 'Nothing fits this choice right now. Try Everything.'}</p>
      <button className="primary" disabled={!n}>Start{size ? ` with ${size}` : ''}</button>
    </form>
    {hard.length > 0 && <div className="panel"><h2>You forget these most</h2><ul className="nb-list">{hard.map(({ item, card }) => <li key={item.id}><Play text={item.kind === 'letter' ? item.en.slice(item.en.indexOf(' ') + 1) : item.s} /><div><b className="english">{item.s}</b><span>{item.en}</span></div><small className="nb-hold">{card.lapses} {card.lapses === 1 ? 'miss' : 'misses'}</small></li>)}</ul></div>}
  </>
}
