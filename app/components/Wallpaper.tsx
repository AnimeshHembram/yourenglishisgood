import type { CSSProperties } from 'react'
import { useEffect, useMemo } from 'react'
import { greetingFor, partOf } from '../content/greetings'
import { MEADOW, WALLS, wallOf, type Wall } from '../content/walls'
import { enter } from '../core/access'
import { sfx } from '../core/effects'
import { setSettings, useStore } from '../core/store'
import { PlusMark } from './Plus'
import { Sheet } from './Sheet'

export function Words({ wall }: { wall: Wall }) {
  return (
    <div className={wall.id === 'hello' ? 'wall-words greeting' : 'wall-words'} style={{ '--size': wall.size } as CSSProperties} role="img" aria-label={wall.name}>
      {wall.back && <i style={{ background: wall.back }} />}
      <svg viewBox={wall.box.join(' ')} aria-hidden="true">{wall.parts.map((p, i) => <path key={i} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.width} strokeLinecap="round" strokeLinejoin="round" />)}</svg>
    </div>
  )
}

const TURN = 'your-english-is-good-greeting'
const lastTurn = () => { try { const [part, n] = (localStorage.getItem(TURN) ?? '').split(':'); return { part, n: Number(n) || 0 } } catch { return { part: '', n: 0 } } }
/** The hello wallpaper: a greeting for the time of day, then a casual one, changing each time the dashboard opens. */
export function Greeting({ wall, now }: { wall: Wall; now: Date }) {
  const part = partOf(now.getHours())
  const turn = useMemo(() => {
    const last = lastTurn()
    if (!last.part) return 0
    // A new part of the day starts with its own greeting.
    return last.part !== part ? last.n + 1 + ((last.n + 1) % 2) : last.n + 1
  }, [part])
  useEffect(() => { try { localStorage.setItem(TURN, `${part}:${turn}`) } catch { /* It starts again from the first one. */ } }, [part, turn])
  const { text, box, d } = greetingFor(part, turn)
  return <Words wall={{ ...wall, name: text, box, parts: [{ ...wall.parts[0], d }] }} />
}

export function WallSheet({ onClose }: { onClose: () => void }) {
  const now = wallOf(useStore().settings.wall)?.id ?? MEADOW
  const pick = (wall: string) => enter(['wallpapers'], () => { sfx.tap(); setSettings({ wall }) })
  return (
    <Sheet title="Choose a wallpaper" onClose={onClose}>
      <PlusMark needs={['wallpapers']} />
      <ul className="walls">
        {WALLS.map((w) => <li key={w.id}><button className={w.paper ? 'bare paper-tile' : 'bare'} aria-label={w.name} aria-pressed={now === w.id} style={{ '--paper': w.bg } as CSSProperties} onClick={() => pick(w.id)}><Words wall={w} /></button></li>)}
        <li><button className="bare" aria-label="Pip in the meadow" aria-pressed={now === MEADOW} onClick={() => pick(MEADOW)}><i className="meadow-tile" /></button></li>
      </ul>
      <button className="primary" onClick={onClose}>Done</button>
    </Sheet>
  )
}
