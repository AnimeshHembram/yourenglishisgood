import type { CSSProperties } from 'react'
import { MEADOW, WALLS, wallOf, type Wall } from '../content/walls'
import { sfx } from '../core/effects'
import { setSettings, useStore } from '../core/store'
import { Sheet } from './Sheet'

export function Words({ wall }: { wall: Wall }) {
  return (
    <div className="wall-words" style={{ '--size': wall.size } as CSSProperties} role="img" aria-label={wall.name}>
      {wall.back && <i style={{ background: wall.back }} />}
      <svg viewBox={wall.box.join(' ')} aria-hidden="true">{wall.parts.map((p, i) => <path key={i} d={p.d} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.width} strokeLinecap="round" strokeLinejoin="round" />)}</svg>
    </div>
  )
}

export function WallSheet({ onClose }: { onClose: () => void }) {
  const now = wallOf(useStore().settings.wall)?.id ?? MEADOW
  const pick = (wall: string) => { sfx.tap(); setSettings({ wall }) }
  return (
    <Sheet title="Choose a wallpaper" onClose={onClose}>
      <ul className="walls">
        {WALLS.map((w) => <li key={w.id}><button className={w.paper ? 'bare paper-tile' : 'bare'} aria-label={w.name} aria-pressed={now === w.id} style={{ '--paper': w.bg } as CSSProperties} onClick={() => pick(w.id)}><Words wall={w} /></button></li>)}
        <li><button className="bare" aria-label="Pip in the meadow" aria-pressed={now === MEADOW} onClick={() => pick(MEADOW)}><i className="meadow-tile" /></button></li>
      </ul>
      <button className="primary" onClick={onClose}>Done</button>
    </Sheet>
  )
}
