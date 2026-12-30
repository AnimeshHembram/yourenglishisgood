import { useMemo } from 'react'
import type { PageProps } from '../app-types'
import { Icon, type IconName } from '../components/Icon'
import { PlusMark } from '../components/Plus'
import { SoundNotice } from '../components/Sound'
import { TopBar } from '../components/TopBar'
import { MOCKS } from '../content/mocks'
import { games } from '../core/games'
import { courseState, gameTotals, useStore } from '../core/store'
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
  const join: Record<string, string> = { conversation: 'Conversations', reading: 'Reading' }
  return (
    <div className="page games">
      <TopBar title="Games" />
      <SoundNotice />
      <PlusMark needs={[courseFeature(course.code), 'games']} what={['round', 'rounds']} />
      {tests.length > 0 && <section className="acts" data-hue="7"><h2>Practice tests</h2><ul>{tests.map((m) => {
        const last = s.tests[m.id]
        return <li key={m.id}><button onClick={() => openTest(m)}><span className="badge"><Icon name="trophy" /></span><span><b>{m.title}</b><small>{m.about}</small><PlusMark needs={[courseFeature(m.course), 'tests']} />{last && <small className="played">{last.total ? `Last time: ${last.right} of ${last.total} right` : 'Done before'}</small>}</span></button></li>
      })}</ul></section>}
      {groups.map(([title, list], k) => (
        <section key={title} className="acts" data-hue={k}><h2>{title}</h2><ul>{list.map((g) => {
          const n = join[g.id] ? 0 : played.get(g.id) ?? 0
          return <li key={g.title}><button disabled={!!g.blocked} onClick={() => start(['games', `game.${g.id}` as FeatureId], () => ({ title: join[g.id] ?? g.title, game: g.id, clock: g.clock, steps: g.steps() }))}><span className="badge"><Icon name={g.id as IconName} /></span><span><b>{g.title}</b><small>{g.blocked || g.about}</small>{!g.blocked && <PlusMark needs={[`game.${g.id}` as FeatureId]} />}{n > 0 && <small className="played">Played {n} {n === 1 ? 'time' : 'times'}</small>}</span></button></li>
        })}</ul></section>
      ))}
    </div>
  )
}
