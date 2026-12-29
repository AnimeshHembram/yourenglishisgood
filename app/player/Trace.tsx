import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { sfx } from '../core/effects'
import { record } from '../core/store'
import { Frame } from './Frame'
import type { StepProps } from './types'

const SIZE = 300
/** Where the four ruled lines sit on the pad, for letters drawn at FONT pixels. */
const FONT = 190, BASE = 195
const RULES = [BASE - 0.785 * FONT, BASE - 0.515 * FONT, BASE, BASE + 0.34 * FONT]
function drawGlyph(ctx: CanvasRenderingContext2D, s: string, color: string) {
  ctx.clearRect(0, 0, SIZE, SIZE)
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `400 ${FONT}px 'Patrick Hand'`
  ctx.fillText(s, SIZE / 2, BASE, SIZE - 20)
}
export function Trace({ step: { item }, onDone }: StepProps<'trace'>) {
  const ghost = useRef<HTMLCanvasElement>(null)
  const ink = useRef<HTMLCanvasElement>(null)
  const [drawn, setDrawn] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>()
  useEffect(() => {
    let live = true
    // Wait for the font, or the outline would come from a fallback.
    void document.fonts.load(`400 ${FONT}px 'Patrick Hand'`, item.s).finally(() => { if (live) drawGlyph(ghost.current!.getContext('2d')!, item.s, '#9ca3af') })
    return () => { live = false }
  }, [item])
  const at = (e: PointerEvent) => { const r = ink.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * SIZE, ((e.clientY - r.top) / r.height) * SIZE] as const }
  const down = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    const c = ink.current!.getContext('2d')!
    c.lineWidth = 16; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = getComputedStyle(ink.current!).color
    const [x, y] = at(e)
    // A browser skips a line of no length, and a tap must draw the dot on an i.
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 0.1, y); c.stroke()
    setDrawn(true); setMsg(undefined)
  }
  const move = (e: PointerEvent) => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; const c = ink.current!.getContext('2d')!; c.lineTo(...at(e)); c.stroke() }
  const clear = () => { ink.current!.getContext('2d')!.clearRect(0, 0, SIZE, SIZE); setDrawn(false); setMsg(undefined) }
  const check = () => {
    const g = ghost.current!.getContext('2d')!.getImageData(0, 0, SIZE, SIZE).data
    const k = ink.current!.getContext('2d')!.getImageData(0, 0, SIZE, SIZE).data
    const N = SIZE / 6
    const grid = (d: Uint8ClampedArray) => { const out = new Uint8Array(N * N); for (let i = 3; i < d.length; i += 4) if (d[i] > 100) { const p = (i - 3) / 4; out[Math.floor(Math.floor(p / SIZE) / 6) * N + Math.floor((p % SIZE) / 6)] = 1 } return out }
    const G = grid(g), K = grid(k)
    const near = (m: Uint8Array, i: number) => { const x = i % N, y = Math.floor(i / N); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (m[(y + dy) * N + x + dx]) return true; return false }
    let gn = 0, hit = 0, kn = 0, stray = 0
    for (let i = 0; i < N * N; i++) { if (G[i]) { gn++; if (near(K, i)) hit++ } if (K[i]) { kn++; if (!near(G, i)) stray++ } }
    const cover = hit / gn, out = stray / Math.max(1, kn)
    const ok = cover > 0.75 && out < 0.2
    record('writing', [], ok)
    if (ok) sfx.right(0); else sfx.wrong()
    setMsg({ ok, text: ok ? 'Good, your line follows the letters.' : cover <= 0.75 ? 'Part of the letter is not covered yet. Clear and try again, or move on.' : 'Some of your line leaves the letter. Clear and try again, or move on.' })
  }
  return (
    <Frame title={`Trace ${item.s}`} actions={<>
      <button onClick={clear} disabled={!drawn}>Clear</button>
      {drawn && !msg ? <button className="primary" onClick={check}>Check</button> : <button className="primary" onClick={onDone}>{msg ? 'Continue' : 'Skip'}</button>}
    </>}>
      <div className="pad">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">{RULES.map((y, i) => <path key={y} className={i % 3 ? 'blue' : 'red'} d={`M0 ${y}H${SIZE}`} />)}</svg>
        <canvas ref={ghost} width={SIZE} height={SIZE} aria-hidden="true" />
        <canvas ref={ink} width={SIZE} height={SIZE} aria-label={`Drawing area for ${item.s}`} onPointerDown={down} onPointerMove={move} />
      </div>
      <p className={`hint ${msg?.ok ? 'good' : ''}`} role="status">{msg?.text ?? 'Draw over the grey letters with your finger, pen or mouse. This checks the shape, not the stroke order.'}</p>
    </Frame>
  )
}
