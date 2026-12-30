import { useMemo } from 'react'
import type { PageProps } from '../app-types'
import { Icon, type IconName } from '../components/Icon'
import { PlusMark } from '../components/Plus'
import { SoundNotice } from '../components/Sound'
import { TopBar } from '../components/TopBar'
import { MOCKS } from '../content/mocks'
import { games } from '../core/games'
import { courseState, gameTotals, useStore } from '../core/store'
import { testNeeds, unitNeeds } from '../core/needs'
import type { Unit } from '../core/types'
import { courseFeature, type FeatureId } from '../plans'
import { canPlay, useVoices } from '../core/voice'

export function Games({ course, start, openTest }: PageProps) {
  const s = useStore()
  const l = courseState(s)
  useVoices()
  const sound = canPlay()
  const groups = useMemo(() => games(course, l, sound), [course, l, sound])
  const played = new Map(gameTotals(s.log, s.past).map((g) => [g.key, g.rounds]))
  const tests = MOCKS.filter((m) => m.course === course.code)
  const needs = (g: { id: string; unit?: Unit }): FeatureId[] => [`game.${g.id}` as FeatureId, ...(g.unit ? unitNeeds(course, g.unit) : [])]
  const join: Record<string, string> = { conversation: 'Conversations', reading: 'Reading' }
  return (
    <div className="page games">
      <TopBar title="Games" />
      <SoundNotice />
      <PlusMark needs={[courseFeature(course.code), 'games']} what={['round', 'rounds']} />
      {tests.length > 0 && <section className="acts" data-hue="7"><h2>Practice tests</h2><ul>{tests.map((m) => {
        const last = s.tests[m.id]
        return <li key={m.id}><button onClick={() => openTest(m)}><span className="badge"><Icon name="trophy" /></span><span><b>{m.title}</b><small>{m.about}</small><PlusMark needs={[courseFeature(m.course), ...testNeeds(m)]} />{last && <small className="played">{last.total ? `Last time: ${last.right} of ${last.total} right` : 'Done before'}</small>}</span></button></li>
        })}</ul>{s.attempts.some((a) => tests.some((m) => m.id === a.mock)) && <a className="more-link" href="#/learn/report">What your tests show <PlusMark needs={['plus.report']} /></a>}</section>}
      <a className="tool-link" href="#/learn/speaking"><Icon name="say" /><span><b>Speaking studio</b><small>Timed topics, follow-up questions and conversations</small></span><PlusMark needs={['plus.speaking']} /></a>
      {groups.map(([title, list], k) => (
        <section key={title} className="acts" data-hue={k}><h2>{title}</h2><ul>{list.map((g) => {
          const n = join[g.id] ? 0 : played.get(g.id) ?? 0
          return <li key={g.title}><button disabled={!!g.blocked} onClick={() => start(['games', ...needs(g)], () => ({ title: join[g.id] ?? g.title, game: g.id, clock: g.clock, steps: g.steps() }))}><span className="badge"><Icon name={g.id as IconName} /></span><span><b>{g.title}</b><small>{g.blocked || g.about}</small>{!g.blocked && <PlusMark needs={needs(g)} />}{n > 0 && <small className="played">Played {n} {n === 1 ? 'time' : 'times'}</small>}</span></button></li>
        })}</ul></section>
      ))}
    </div>
  )
}
