import type { PageProps } from '../app-types'
import { Icon, type IconName } from '../components/Icon'
import { PlusMark } from '../components/Plus'
import { Bar } from '../components/Paper'
import { SKILL_NAMES, skillRound } from '../core/games'
import { courseState, get, holdOf, minutes, skillScores, unitDone, useStore, weekReport } from '../core/store'
import type { Skill } from '../core/types'
import { canPlay, useVoices } from '../core/voice'

const LOOK: Record<Skill, IconName> = { vocabulary: 'flashcards', grammar: 'builder', listening: 'listen', speaking: 'say', reading: 'reading', writing: 'write' }

/** What you did lately, answers for each day. */
function Week() {
  const w = weekReport(useStore())
  const top = Math.max(1, ...w.days.map((d) => d.answers))
  const facts: [string, string][] = [[`${w.active} of 7`, 'Days practised'], [w.seconds ? minutes(w.seconds) : '0 min', 'Time'], [String(w.answers), 'Answers'], [String(w.lessons), 'Lessons'], [String(w.games), 'Game rounds']]
  return (
    <section className="pg-week" aria-label="Your last seven days">
      <h2>Your last 7 days</h2>
      <ol>{w.days.map(({ date, answers }) => <li key={+date}><b>{answers}</b><span className="col" aria-hidden="true"><i style={{ height: `${(answers / top) * 100}%` }} /></span><small>{date.toLocaleDateString('en', { weekday: 'short' })}</small><span className="sr"> answers</span></li>)}</ol>
      <dl>{facts.map(([n, name]) => <div key={name}><dt>{name}</dt><dd>{n}</dd></div>)}</dl>
      <p className="quiet">In all your courses together.</p>
    </section>
  )
}
/** The week, how each skill is going, and one press to work on it. */
export function Progress({ course, start }: PageProps) {
  const l = courseState(useStore())
  useVoices()
  const sound = canPlay()
  const scores = skillScores(l)
  const ranked = scores.filter((s) => s.score !== undefined && (sound || s.skill !== 'listening')).sort((a, b) => a.score! - b.score!)
  // Only point at a skill when it is really behind.
  const weak = ranked.length > 1 && ranked[0].score! < 0.85 ? ranked[0].skill : undefined
  const items = course.units.flatMap((u) => u.items)
  const met = items.filter((i) => l.cards[i.id])
  const known = met.filter((i) => holdOf(l.cards[i.id]) === 'known').length
  const units = course.units.filter((u) => u.items.length)
  const facts: [number, string, string][] = [
    [units.filter((u) => unitDone(l, u)).length, `of ${units.length}`, 'Units finished'],
    [met.length, `of ${items.length}`, 'Learned'],
    [known, `of ${met.length}`, 'Known well'],
  ]
  return (
    <section className="progress" aria-label="Progress">
      <Week />
      <a className="tool-link" href="#/learn/report"><Icon name="progress" /><span><b>Detailed report</b><small>Compare weeks and months, skills over time and practice tests</small></span><PlusMark needs={['plus.report']} /></a>
      <h2>{course.name}</h2>
      <dl className="pg-facts">{facts.map(([n, of, name]) => <div key={name}><dt>{name}</dt><dd>{n}<small>{of}</small></dd></div>)}</dl>
      <p className="quiet">Learned counts words and sentences you have met. Known well means you still remembered them after weeks.</p>
      <h2>Your six skills</h2>
      <p className="quiet">First tries in your last 30 answers.</p>
      <ul className="pg-skills">{scores.map(({ skill, score, answers }) => {
        const mute = skill === 'listening' && !sound
        return (
          <li key={skill}>
            <Icon name={LOOK[skill]} />
            <div>
              <b>{SKILL_NAMES[skill]}{skill === weak && <span className="pg-weak">Start here</span>}</b>
              {score === undefined ? <small>{mute ? 'Needs an English voice on this device' : answers ? `${5 - answers} more ${answers === 4 ? 'answer' : 'answers'} to see your score` : 'Not practised yet'}</small>
                : <><Bar value={score} label={`${SKILL_NAMES[skill]}, right on the first try`} /><small>{Math.round(score * 100)}% right</small></>}
            </div>
            <button className={skill === weak ? 'primary' : ''} disabled={mute} aria-label={`Practise ${SKILL_NAMES[skill].toLowerCase()}`} onClick={() => start(['practice'], () => skillRound(course, courseState(get()), skill, canPlay()))}>Practise</button>
          </li>
        )
      })}</ul>
      <p className="quiet">Speaking counts how you rate yourself. The app does not score pronunciation.</p>
    </section>
  )
}
