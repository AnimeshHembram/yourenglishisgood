import { useState } from 'react'
import type { PageProps } from '../app-types'
import { Bar } from '../components/Paper'
import { BackTo, PlusOnly } from '../components/PlusOnly'
import { SKILL_NAMES } from '../core/games'
import { report, testReport } from '../core/report'
import { minutes, useStore } from '../core/store'

const pct = (n: number) => `${Math.round(n * 100)}%`
const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
function Change({ now, before, unit = '' }: { now?: number; before?: number; unit?: string }) {
  if (now === undefined || before === undefined || Math.round(now) === Math.round(before)) return null
  const by = Math.round(now) - Math.round(before)
  return <span className={by > 0 ? 'chg up' : 'chg down'}>{by > 0 ? '▲' : '▼'} {Math.abs(by)}{unit}<span className="sr"> {by > 0 ? 'more' : 'less'} than before</span></span>
}
export function Report(p: PageProps) {
  return <section className="tool" aria-label="Detailed report"><BackTo to="learn/progress" name="Progress" /><h2 className="tool-name">Detailed report</h2>
    <PlusOnly need="plus.report" about="Compare this week or month with the one before, see every skill over time, where your hours go and what your practice tests say about you."><Inner {...p} /></PlusOnly></section>
}
function Inner({ course }: PageProps) {
  const s = useStore()
  const [days, setDays] = useState(7)
  const r = report(s, course, days), t = testReport(s.attempts, course)
  const all = r.areas.reduce((n, [, x]) => n + x, 0), top = Math.max(1, ...r.calendar.map((d) => d.answers))
  const facts: [string, string, number, number, string?][] = [
    ['Time', r.now.seconds ? minutes(r.now.seconds) : '0 min', r.now.seconds / 60, r.before.seconds / 60, ' min'], ['Answers', String(r.now.answers), r.now.answers, r.before.answers],
    ['Lessons', String(r.now.lessons), r.now.lessons, r.before.lessons], ['Days active', `${r.now.active} of ${days}`, r.now.active, r.before.active]]
  return <>
    <div className="opts" role="group" aria-label="Period">{[7, 30].map((d) => <button key={d} aria-pressed={days === d} onClick={() => setDays(d)}>Last {d} days</button>)}</div>
    <div className="panel"><h2>{course.name}</h2>
      <dl className="rp-facts">{facts.map(([name, shown, now, before, unit]) => <div key={name}><dt>{name}</dt><dd>{shown}<Change now={now} before={before} unit={unit} /></dd></div>)}
        <div><dt>Right first time</dt><dd>{r.now.score === undefined ? 'Too few' : pct(r.now.score)}<Change now={r.now.score === undefined ? undefined : r.now.score * 100} before={r.before.score === undefined ? undefined : r.before.score * 100} unit=" points" /></dd></div></dl>
      <p className="quiet">Arrows compare with the {days} days before.</p></div>
    {r.insights.length > 0 && <div className="panel"><h2>What stands out</h2><ul className="dots">{r.insights.map((x) => <li key={x}>{x}</li>)}</ul></div>}
    <div className="panel"><h2>Skills</h2>
      <ul className="rp-skills">{r.skills.map((x) => <li key={x.skill}><b>{SKILL_NAMES[x.skill]}</b>{x.now === undefined ? <small>{x.answers ? `${x.answers} answers, too few to judge` : 'Not practised'}</small> : <><Bar value={x.now} label={SKILL_NAMES[x.skill]} /><small>{pct(x.now)} of {x.answers} answers <Change now={x.now * 100} before={x.before === undefined ? undefined : x.before * 100} unit=" points" /></small></>}</li>)}</ul>
      <p className="quiet">These numbers are collected from version 1.0.27 on, so they fill up as you practise. Speaking counts your own marks.</p></div>
    {all > 0 && <div className="panel"><h2>Where your time goes</h2><ul className="rp-skills">{r.areas.map(([name, x]) => <li key={name}><b>{name}</b><Bar value={x / all} label={name} /><small>{minutes(x)}, {pct(x / all)}</small></li>)}</ul></div>}
    <div className="panel"><h2>Twelve weeks</h2>
      <div className="cal" role="img" aria-label={`You practised on ${r.calendar.filter((d) => d.answers).length} of the last 84 days`}>{r.calendar.map((d, i) => <i key={i} title={`${day(d.date)}: ${d.answers} answers`} data-n={d.answers ? Math.ceil((d.answers / top) * 4) : 0} />)}</div>
      <p className="quiet">All courses. From {day(r.calendar[0].date)} to today. A brighter square means more answers.</p></div>
    <div className="panel"><h2>Memory</h2>
      <dl className="rp-facts"><div><dt>Known well</dt><dd>{r.hold.known}</dd></div><div><dt>Still learning</dt><dd>{r.hold.learning}</dd></div></dl>
      {r.hard.length > 0 && <p>Hardest for you: {r.hard.map((k) => k.item.s.replace(/[.?!]$/, '')).join(', ')}. <a href="#/learn/revision">Practise them</a></p>}</div>
    <div className="panel" id="tests"><h2>Practice tests</h2>
      {!t.count ? <p className="quiet">Take a practice test in Games. After it, this part shows your weakest sections and question types.</p> : <>
        {t.tests.map((x) => <div key={x.id} className="rp-test"><b>{x.title}</b><ol className="bars">{x.runs.slice(-6).map((a) => <li key={a.at}><b>{a.total ? pct(a.right / a.total) : '–'}</b><span className="col" aria-hidden="true"><i style={{ height: a.total ? pct(a.right / a.total) : 0 }} /></span><small>{day(new Date(a.at))}</small><span className="sr">, {a.right} of {a.total} right in {minutes(a.seconds)}</span></li>)}</ol></div>)}
        {t.parts.length > 0 && <><h3>By section</h3><Rows rows={t.parts} /></>}
        {t.types.length > 0 && <><h3>By question type</h3><Rows rows={t.types} /></>}
        <ul className="dots">
          {t.types.length > 1 && t.types[0].score < 0.8 && t.types[0].total >= 4 && <li>{t.types[0].name} costs you the most points. {TIPS[t.types[0].name]}</li>}
          {t.blank > 0 && <li>You left {t.blank} {t.blank === 1 ? 'question' : 'questions'} empty. A guess costs nothing in IELTS and TOEFL.</li>}
          {t.late > 0 && <li>The clock ran out {t.late === 1 ? 'once' : `${t.late} times`}. Leave a hard question, go on, and come back at the end.</li>}
        </ul></>}
      <p className="quiet">Practice scores are not official band scores.</p></div>
  </>
}
const TIPS: Record<string, string> = {
  'Choosing an answer': 'Cross out the choices you can prove wrong before you pick.',
  'True, False or Not Given': 'False needs a sentence that says the opposite. If the text says nothing, it is Not Given.',
  'Writing a word or number': 'Read the gap first and decide what kind of word fits, then check the spelling.',
  'Putting words in order': 'Find the subject and the verb first, then add the rest.',
}
const Rows = ({ rows }: { rows: { name: string; right: number; total: number; score: number }[] }) => <ul className="rp-skills">{rows.map((x) => <li key={x.name}><b>{x.name}</b><Bar value={x.score} label={x.name} /><small>{x.right} of {x.total} right</small></li>)}</ul>
