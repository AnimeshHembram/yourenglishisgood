import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { canPlay, play, stop } from '../engine/audio'
import { checkOrder, checkTyped } from '../engine/check'
import { sfx } from '../engine/effects'
import { shuffle } from '../engine/exercises'
import { record } from '../engine/store'
import type { Exercise, Item } from '../engine/types'
import { Icon, Play, Ruled, sizeFor } from './common'

export interface Result { ok: boolean; message?: string }
interface Props<K extends Exercise['kind']> {
  step: Extract<Exercise, { kind: K }>
  answered: boolean
  onAnswer: (r: Result) => void
  onDone: () => void
}
type Any = Omit<Props<Exercise['kind']>, 'step'> & { step: Exercise }

export function StepView(p: Any) {
  switch (p.step.kind) {
    case 'intro': return <Intro {...p} step={p.step} />
    case 'note': return <NoteStep {...p} step={p.step} />
    case 'choice': return <Choice {...p} step={p.step} />
    case 'match': return <Match {...p} step={p.step} />
    case 'build': case 'scramble': return <Tiles {...p} step={p.step} />
    case 'type': return <Typing {...p} step={p.step} />
    case 'trace': return <Trace {...p} step={p.step} />
    case 'speak': return <Speak {...p} step={p.step} />
    case 'flash': return <Flash {...p} step={p.step} />
  }
}

function useAutoplay(text: string | undefined) {
  useEffect(() => {
    if (text) play(text)
    return stop
  }, [text])
}
/** What a voice should say for an item. A letter is heard through its example word. */
const spoken = (i: Item) => (i.kind === 'letter' ? i.en.slice(i.en.indexOf(' ') + 1) : i.s)
function Extra({ item }: { item: Item }) {
  if (!item.say && !item.note) return null
  return <div className="item-notes">{item.say && <p>Say it: <b>{item.say}</b></p>}{item.note && <p>{item.note}</p>}</div>
}

function Intro({ step: { item }, onDone }: Props<'intro'>) {
  useAutoplay(spoken(item))
  return (
    <div className="step">
      <h2>{item.kind === 'letter' ? 'New letter' : item.kind === 'word' ? 'New word' : 'New sentence'}</h2>
      <Ruled size={sizeFor(item.s)}>{item.s}</Ruled>
      <p className={item.kind === 'letter' ? 'prompt picture' : 'prompt'}>{item.en}</p>
      <div className="row"><Play text={spoken(item)} big /><Play text={spoken(item)} slow big /></div>
      <Extra item={item} />
      <button className="primary" autoFocus onClick={onDone}>Continue</button>
    </div>
  )
}
function NoteStep({ step: { note }, onDone }: Props<'note'>) {
  return (
    <div className="step">
      <article className="note"><h2>{note.title}</h2>{note.body.split('\n').map((l) => <p key={l}>{l}</p>)}</article>
      <button className="primary" autoFocus onClick={onDone}>Continue</button>
    </div>
  )
}

function Choice({ step, answered, onAnswer }: Props<'choice'>) {
  const [picked, setPicked] = useState<number>()
  useAutoplay(step.listen)
  const pick = (i: number) => {
    if (answered || picked !== undefined) return
    setPicked(i)
    const ok = i === step.answer
    onAnswer({ ok, message: ok ? undefined : step.why })
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => { const n = Number(e.key); if (n >= 1 && n <= step.options.length) pick(n - 1) }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const emoji = step.options.every((o) => o.name)
  return (
    <div className="step">
      {step.passage && <div className="passage">{step.passage.map((l) => <p key={l}>{l}</p>)}<Play text={step.passage.join(' ')} /></div>}
      {step.talk && step.talk.length > 0 && <ol className="talk">{step.talk.map((l, i) => <li key={i} className={l.me ? 'me' : ''}><span className="sr">{l.me ? 'You: ' : 'Them: '}</span>{l.text}</li>)}</ol>}
      <h2>{step.ask}</h2>
      {step.listen && <div className="row"><Play text={step.listen} big /><Play text={step.listen} slow big /></div>}
      {step.prompt && (step.english ? <Ruled size={sizeFor(step.prompt)}>{step.prompt}</Ruled> : <p className={step.item?.kind === 'letter' ? 'prompt picture' : 'prompt'}>{step.prompt}</p>)}
      <div className={`options ${emoji || step.options.every((o) => o.label.length < 13) ? 'tight' : ''} ${emoji ? 'emoji' : ''}`}>
        {step.options.map((o, i) => (
          <button key={i} disabled={answered} onClick={() => pick(i)} aria-label={o.name}
            className={`${o.english ? 'english' : ''} ${answered || picked !== undefined ? (i === step.answer ? 'right' : i === picked ? 'wrong' : 'dim') : ''}`}>{!emoji && <kbd aria-hidden="true">{i + 1}</kbd>}<span>{o.label}</span></button>
        ))}
      </div>
    </div>
  )
}

function Match({ step, answered, onAnswer }: Props<'match'>) {
  const left = useMemo(() => shuffle(step.items), [step])
  const right = useMemo(() => shuffle(step.items), [step])
  const [a, setA] = useState<string>()
  const [b, setB] = useState<string>()
  const [done, setDone] = useState<string[]>([])
  const [miss, setMiss] = useState<string[]>([])
  const [slips, setSlips] = useState<string[]>([])
  const choose = (side: 'a' | 'b', id: string) => {
    const x = side === 'a' ? id : a
    const y = side === 'b' ? id : b
    setMiss([])
    if (!x || !y) { setA(x); setB(y); return }
    setA(undefined); setB(undefined)
    if (x !== y) { setMiss([x, y]); setSlips((s) => [...new Set([...s, x])]); return }
    const next = [...done, x]
    setDone(next)
    sfx.tap()
    if (next.length === step.items.length) {
      const missed = step.items.filter((i) => slips.includes(i.id))
      onAnswer({ ok: missed.length === 0, message: missed.length ? `Look again at: ${missed.map((i) => i.s).join(', ')}.` : undefined })
    }
  }
  const cls = (id: string, on?: string) => (done.includes(id) ? 'right' : miss.includes(id) ? 'wrong' : on === id ? 'on' : '')
  return (
    <div className="step">
      <h2>Match the pairs</h2>
      <div className="match">
        <div>{left.map((i) => <button key={i.id} disabled={answered || done.includes(i.id)} aria-pressed={a === i.id} className={`english ${cls(i.id, a)}`} onClick={() => choose('a', i.id)}>{i.s}</button>)}</div>
        <div>{right.map((i) => <button key={i.id} disabled={answered || done.includes(i.id)} aria-pressed={b === i.id} className={`mean ${cls(i.id, b)}`} onClick={() => choose('b', i.id)}>{i.en}</button>)}</div>
      </div>
    </div>
  )
}

function Tiles({ step, answered, onAnswer }: Props<'build' | 'scramble'>) {
  const [picked, setPicked] = useState<number[]>([])
  const word = step.kind === 'scramble'
  const check = () => {
    const parts = picked.map((i) => step.tiles[i])
    const ok = word ? parts.join('') === step.item.s : checkOrder(parts, step.item)
    onAnswer({ ok, message: ok ? undefined : word ? `The word is "${step.item.s}".` : `The usual order is: "${step.item.s}"` })
  }
  return (
    <div className="step">
      <h2>{word ? 'Put the word together' : 'Build the sentence'}</h2>
      <p className="prompt">{step.item.en}</p>
      <div className={`tray ${word ? 'joined' : ''}`} role="group" aria-label="Your answer">
        {picked.map((i, k) => <button key={i} className="english" disabled={answered} onClick={() => setPicked(picked.filter((_, x) => x !== k))}>{step.tiles[i]}</button>)}
      </div>
      <div className="tiles">
        {step.tiles.map((t, i) => <button key={i} disabled={answered || picked.includes(i)} className={`english ${picked.includes(i) ? 'used' : ''}`} onClick={() => { sfx.tap(); setPicked([...picked, i]) }}>{t}</button>)}
      </div>
      {!answered && <button className="primary" disabled={picked.length !== step.tiles.length} onClick={check}>Check</button>}
    </div>
  )
}

function Typing({ step, answered, onAnswer }: Props<'type'>) {
  const [text, setText] = useState('')
  const listen = step.listen && canPlay()
  useAutoplay(listen ? step.item.s : undefined)
  const check = () => {
    const v = checkTyped(text, step.item)
    onAnswer({ ok: v === 'correct', message: v === 'close' ? `Very close, one letter is off. It is "${step.item.s}".` : v === 'wrong' ? `It is "${step.item.s}".` : undefined })
  }
  return (
    <form className="step" onSubmit={(e) => { e.preventDefault(); if (!answered && text.trim()) check() }}>
      <h2>{listen ? 'Type what you hear' : 'Type the word'}</h2>
      {listen && <div className="row"><Play text={step.item.s} big /><Play text={step.item.s} slow big /></div>}
      <p className={listen ? 'hint' : 'prompt'}>{step.item.en}</p>
      {!listen && <p className="hint">Starts with "{step.item.s[0]}", {step.item.s.replace(/ /g, '').length} letters{step.item.s.includes(' ') ? ` in ${step.item.s.split(' ').length} words` : ''}</p>}
      <input className="answer" autoFocus value={text} readOnly={answered} onChange={(e) => setText(e.target.value)} aria-label="Your answer" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
      {!answered && <button className="primary" disabled={!text.trim()}>Check</button>}
    </form>
  )
}

const SIZE = 300
/** Where the four ruled lines sit on the pad, for letters drawn at FONT pixels. */
const FONT = 190, BASE = 195
const RULES = [BASE - 0.78 * FONT, BASE - 0.5 * FONT, BASE, BASE + 0.26 * FONT]
function drawGlyph(ctx: CanvasRenderingContext2D, s: string, color: string) {
  ctx.clearRect(0, 0, SIZE, SIZE)
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `400 ${FONT}px Andika`
  ctx.fillText(s, SIZE / 2, BASE, SIZE - 20)
}
function Trace({ step: { item }, onDone }: Props<'trace'>) {
  const ghost = useRef<HTMLCanvasElement>(null)
  const ink = useRef<HTMLCanvasElement>(null)
  const [drawn, setDrawn] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>()
  useEffect(() => {
    let live = true
    // Wait for the font, or the outline would come from a fallback.
    void document.fonts.load(`400 ${FONT}px Andika`, item.s).finally(() => { if (live) drawGlyph(ghost.current!.getContext('2d')!, item.s, '#a9b4c6') })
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
    setMsg({ ok, text: ok ? 'Good, your line follows the letters.' : cover <= 0.75 ? 'Part of the letter is not covered yet. Clear and try again, or move on.' : 'Some of your line leaves the letter. Clear and try again, or move on.' })
  }
  return (
    <div className="step">
      <h2>Trace {item.s}</h2>
      <div className="pad">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">{RULES.map((y, i) => <path key={y} className={i % 3 ? 'blue' : 'red'} d={`M0 ${y}H${SIZE}`} />)}</svg>
        <canvas ref={ghost} width={SIZE} height={SIZE} aria-hidden="true" />
        <canvas ref={ink} width={SIZE} height={SIZE} aria-label={`Drawing area for ${item.s}`} onPointerDown={down} onPointerMove={move} />
      </div>
      <p className={`hint ${msg?.ok ? 'good' : ''}`} role="status">{msg?.text ?? 'Draw over the grey letters with your finger, pen or mouse. This checks the shape, not the stroke order.'}</p>
      <div className="row">
        <button onClick={clear} disabled={!drawn}>Clear</button>
        {drawn && !msg ? <button className="primary" onClick={check}>Check</button> : <button className="primary" onClick={onDone}>{msg ? 'Continue' : 'Skip'}</button>}
      </div>
    </div>
  )
}

function Speak({ step: { text, cue, say }, onDone }: Props<'speak'>) {
  const [state, setState] = useState<'idle' | 'recording' | 'done' | 'blocked'>('idle')
  const [url, setUrl] = useState<string>()
  const rec = useRef<MediaRecorder>(undefined)
  const alive = useRef(true)
  useAutoplay(text)
  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; if (rec.current?.state === 'recording') rec.current.stop() }
  }, [])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const start = async () => {
    stop()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive.current) { stream.getTracks().forEach((t) => t.stop()); return }
      const r = new MediaRecorder(stream)
      const parts: Blob[] = []
      r.ondataavailable = (e) => parts.push(e.data)
      r.onstop = () => { stream.getTracks().forEach((t) => t.stop()); if (alive.current) { setUrl(URL.createObjectURL(new Blob(parts, { type: r.mimeType }))); setState('done') } }
      rec.current = r
      r.start()
      setState('recording')
    } catch { setState('blocked') }
  }
  const rate = (ok: boolean) => { record('speaking', [], ok); onDone() }
  const model = canPlay()
  return (
    <div className="step">
      <h2>Say it aloud</h2>
      <Ruled size={sizeFor(text)}>{text}</Ruled>
      {cue && <p className="hint">{cue}</p>}
      {say && <div className="item-notes"><p>Say it: <b>{say}</b></p></div>}
      <div className="row">
        <Play text={text} big /><Play text={text} slow big />
        {state === 'recording' ? <button className="recording" onClick={() => rec.current?.stop()}><Icon name="mic" /> Stop</button> : <button onClick={start}><Icon name="mic" /> {url ? 'Record again' : 'Record'}</button>}
      </div>
      {url && <audio controls src={url} aria-label="Your recording" />}
      <p className="hint">{state === 'blocked' ? 'The microphone is not available. Allow it in your browser settings, or say the line aloud without recording.' : model ? 'Listen, record yourself, then compare. Your recording stays on this device and is deleted when you move on.' : 'No English voice was found here, so record yourself and listen back for anything unclear.'}</p>
      <p><b>How did it go?</b> You are the judge here; the app does not score pronunciation.</p>
      <div className="row"><button onClick={() => rate(false)}>Needs more practice</button><button className="primary" onClick={() => rate(true)}>Sounded close</button></div>
    </div>
  )
}
function Flash({ step: { item }, onDone }: Props<'flash'>) {
  const [open, setOpen] = useState(false)
  const rate = (ok: boolean) => { record('vocabulary', [item], ok); onDone() }
  return (
    <div className="step">
      <h2>{item.kind === 'letter' ? (item.unitId === 'teams' ? 'Which word do you know with these letters?' : 'Which word starts with this letter?') : item.kind === 'word' ? 'Do you remember what this means?' : 'When would you say this?'}</h2>
      <Ruled size={sizeFor(item.s)}>{item.s}</Ruled>
      {open ? <>
        <p className="prompt">{item.en}</p>
        <Play text={spoken(item)} big />
        <Extra item={item} />
        <div className="row"><button onClick={() => rate(false)}>Forgot</button><button className="primary" autoFocus onClick={() => rate(true)}>Remembered</button></div>
      </> : <button className="primary" autoFocus onClick={() => { setOpen(true); play(spoken(item)) }}>Show answer</button>}
    </div>
  )
}
