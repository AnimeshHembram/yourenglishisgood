import { useEffect, useRef, useState } from 'react'
import type { PageProps } from '../app-types'
import { Icon } from '../components/Icon'
import { BackTo, PlusOnly } from '../components/PlusOnly'
import { Play } from '../components/Sound'
import { GROUP_OF, GROUPS, MARKS, TOPICS, type Topic } from '../content/talks'
import { sfx } from '../core/effects'
import { sample } from '../core/exercises'
import { material } from '../core/games'
import { courseState, dayKey, keepTalk, logSession, record, unitOpen, useStore, type Talk } from '../core/store'
import { measureBlob, talkAdvice, type Voiced } from '../core/talk'
import type { Course, Unit } from '../core/types'
import { useAwake } from '../core/useAwake'
import { canPlay, playTalk, stop, useVoices } from '../core/voice'
import { useRecorder } from '../player/useRecorder'

type Job = { kind: 'topic'; topic: Topic } | { kind: 'role'; unit: Unit } | { kind: 'echo'; lines: string[] }
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function Speaking(p: PageProps) {
  const [job, setJob] = useState<Job>()
  const pick = (j?: Job) => { stop(); setJob(j); window.scrollTo(0, 0) }
  useEffect(() => stop, [])
  return <section className="tool" aria-label="Speaking studio">{job ? <button className="link back-to" onClick={() => pick()}>‹ Speaking studio</button> : <BackTo to="learn" name="Lessons" />}<h2 className="tool-name">{!job ? 'Speaking studio' : job.kind === 'topic' ? 'Talk about it' : job.kind === 'role' ? job.unit.dialogue!.title : 'Repeat after the voice'}</h2>
    <PlusOnly need="plus.speaking" about="Timed topics with follow-up questions, whole conversations where you speak your part, and a look at how long you spoke and where you stopped.">
      {!job ? <Choose {...p} onPick={pick} /> : job.kind === 'topic' ? <TopicTalk key={job.topic.id} topic={job.topic} course={p.course} onDone={() => pick()} /> : job.kind === 'role' ? <Role unit={job.unit} course={p.course} onDone={() => pick()} /> : <Echo lines={job.lines} course={p.course} onDone={() => pick()} />}
    </PlusOnly></section>
}
function Choose({ course, onPick }: PageProps & { onPick: (j: Job) => void }) {
  const s = useStore(), l = courseState(s)
  useVoices()
  const mine = s.talks.filter((t) => t.course === course.code)
  const spoken = Math.round(mine.reduce((n, t) => n + (t.voiced?.speaking ?? 0), 0))
  const groups = Object.keys(GROUPS).sort((a, b) => Number(b === GROUP_OF[course.code]) - Number(a === GROUP_OF[course.code]))
  const scenes = course.units.filter((u, i) => u.dialogue && unitOpen(l, course, i))
  const said = (id: string) => mine.filter((t) => t.id === id).length
  return <>
    {mine.length > 0 && <div className="panel"><h2>So far</h2><dl className="rp-facts"><div><dt>Talks</dt><dd>{mine.length}</dd></div><div><dt>Time speaking</dt><dd>{clock(spoken)}</dd></div>{MARKS.length > 0 && <div><dt>Your marks</dt><dd>{average(mine)}</dd></div>}</dl><p className="quiet">Marks are your own, from 1 to 3. The app measures time and silence. It does not score pronunciation or grammar.</p></div>}
    <section className="tool-group"><h2>Repeat after the voice</h2><ul><li><button disabled={!canPlay()} onClick={() => { sfx.tap(); const m = material(course, l); onPick({ kind: 'echo', lines: sample(m.sentences, 6).map((i) => i.s) }) }}><b>Six sentences</b><small>{canPlay() ? 'Copy the rhythm and compare your time with the voice' : 'Needs an English voice on this device'}</small></button></li></ul></section>
    {groups.map((g) => <section key={g} className="tool-group"><h2>{GROUPS[g]}</h2><ul>{TOPICS.filter((t) => t.group === g).map((t) => <li key={t.id}><button onClick={() => { sfx.tap(); onPick({ kind: 'topic', topic: t }) }}><b>{t.q}</b><small>{t.seconds} seconds and two follow-up questions{said(t.id) > 0 && `. Done ${said(t.id)}x`}</small></button></li>)}</ul></section>)}
    {!scenes.length && <p className="quiet">Conversations where you play a part open as you reach them in your lessons.</p>}
    {scenes.length > 0 && <section className="tool-group"><h2>Play a part</h2><ul>{scenes.map((u) => <li key={u.id}><button onClick={() => { sfx.tap(); onPick({ kind: 'role', unit: u }) }}><b>{u.dialogue!.title}</b><small>{u.title}. Speak your side of the conversation{said(`role:${u.id}`) > 0 && `. Done ${said(`role:${u.id}`)}x`}</small></button></li>)}</ul></section>}
  </>
}
const average = (list: Talk[]) => { const m = list.flatMap((t) => t.marks); return m.length ? (m.reduce((a, b) => a + b, 0) / m.length).toFixed(1) : '–' }
/** Saves one finished talk: in the history, on the dashboard and as speaking practice. */
function save(course: Course, t: Omit<Talk, 'at' | 'day' | 'course'>, seconds: number) {
  const day = dayKey(), good = !t.marks.length || t.marks.reduce((a, b) => a + b, 0) / t.marks.length >= 2
  record('speaking', [], good)
  keepTalk({ ...t, at: Date.now(), day, course: course.code })
  logSession({ id: Date.now() + Math.random(), day, course: course.code, kind: 'game', key: `talk:${t.kind}`, title: t.kind === 'topic' ? 'Talk about it' : t.kind === 'role' ? 'Play a part' : 'Repeat after the voice', right: 0, total: 0, seconds: Math.round(seconds), done: true })
  sfx.finish()
}

/** A clock on the wall, so a sleeping tab does not gain time. */
function useLeft(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    setLeft(seconds)
    if (!running) return
    const until = Date.now() + seconds * 1000
    const t = setInterval(() => { const n = Math.max(0, Math.ceil((until - Date.now()) / 1000)); setLeft(n); if (!n) { clearInterval(t); end.current() } }, 200)
    return () => clearInterval(t)
  }, [seconds, running])
  return left
}
interface Take { url?: string; blob?: Blob }
/** Records one answer. The blob arrives a moment after the end, so the parent is told when both are there. */
function Answer({ q, prep, seconds, onTake, children }: { q: string; prep: number; seconds: number; onTake: (t: Take) => void; children?: React.ReactNode }) {
  const [phase, setPhase] = useState<'ready' | 'prep' | 'talk' | 'end'>('ready')
  const rec = useRecorder(), sent = useRef(false)
  useAwake(phase !== 'ready')
  const give = (t: Take) => { if (!sent.current) { sent.current = true; onTake(t) } }
  const talk = async () => { stop(); setPhase('talk'); await rec.start() }
  const finish = async () => { if (phase !== 'talk') return; setPhase('end'); if (!(await rec.stop())) give({}) }
  useEffect(() => { if (rec.blob && rec.url) give({ url: rec.url, blob: rec.blob }) }) // eslint-disable-line
  const before = useLeft(prep, phase === 'prep', () => void talk())
  const left = useLeft(seconds, phase === 'talk' && rec.state !== 'idle', () => void finish())
  return (
    <div className="panel talk-box">
      <div className="talk-q"><h2>{q}</h2><Play text={q} /></div>
      {children}
      <p className={`talk-clock ${phase === 'talk' && left <= 10 ? 'low' : ''}`} role="timer">{clock(phase === 'prep' ? before : phase === 'ready' && prep ? prep : left)}</p>
      <p role="status">{phase === 'ready' ? (prep ? `${prep} seconds to think, then ${seconds} to speak.` : `You have ${seconds} seconds.`) : phase === 'prep' ? 'Think now. A few words on paper help.' : phase === 'end' ? 'Saving...' : rec.state === 'recording' ? 'Recording. Speak now.' : rec.state === 'blocked' ? 'The microphone is not available. Speak aloud anyway; the clock is running.' : 'Allow the microphone to begin.'}</p>
      {phase === 'ready' ? <button className="primary" autoFocus onClick={() => (prep ? setPhase('prep') : void talk())}>{prep ? 'Start thinking' : 'Answer'}</button> : phase === 'prep' ? <button className="primary" onClick={() => void talk()}>Speak now</button> : <button className="primary" disabled={phase === 'end'} onClick={() => void finish()}>I have finished</button>}
    </div>
  )
}
const FOLLOW = 30
function TopicTalk({ topic, course, onDone }: { topic: Topic; course: Course; onDone: () => void }) {
  const [takes, setTakes] = useState<Take[]>([])
  const [voiced, setVoiced] = useState<Voiced>()
  const [ready, setReady] = useState(false)
  const [marks, setMarks] = useState<number[]>([])
  const began = useRef(Date.now()), spent = useRef(0)
  const all = useRef(takes)
  all.current = takes
  useEffect(() => () => all.current.forEach((t) => { if (t.url) URL.revokeObjectURL(t.url) }), [])
  const at = takes.length, asks = [topic.q, ...topic.follow]
  const take = (t: Take) => {
    spent.current = (Date.now() - began.current) / 1000
    if (!at) { if (t.blob) void measureBlob(t.blob).then((v) => { setVoiced(v); setReady(true) }); else setReady(true) }
    setTakes((old) => [...old, t]); window.scrollTo(0, 0)
  }
  if (at < asks.length) return <Answer key={at} q={asks[at]} prep={at ? 0 : topic.prep} seconds={at ? FOLLOW : topic.seconds} onTake={take}>
    {!at ? <div className="talk-help"><div><h3>Talk about</h3><ul className="dots">{topic.points.map((x) => <li key={x}>{x}</li>)}</ul></div><div><h3>Useful beginnings</h3><ul className="dots english">{topic.phrases.map((x) => <li key={x}>{x}</li>)}</ul></div></div> : <p className="quiet">Follow-up question {at} of {topic.follow.length}</p>}
  </Answer>
  const finish = () => { save(course, { kind: 'topic', id: topic.id, title: topic.q, goal: topic.seconds, ...(voiced && { voiced }), marks: marks.filter(Boolean) }, Math.min(spent.current, topic.prep + topic.seconds + FOLLOW * topic.follow.length)); onDone() }
  return <>
    <div className="panel"><h2>Listen to yourself</h2>{asks.map((q, i) => <div key={q} className="talk-take"><b>{q}</b>{takes[i].url ? <audio controls src={takes[i].url} aria-label={`Your answer: ${q}`} /> : <small>Not recorded.</small>}</div>)}<p className="quiet">Recordings stay on this device and are deleted when you leave this page.</p></div>
    {!ready ? <p role="status">Measuring...</p> : voiced && <div className="panel"><h2>What the recording shows</h2>
      <dl className="rp-facts"><div><dt>Speaking</dt><dd>{Math.round(voiced.speaking)} s</dd></div><div><dt>Goal</dt><dd>{topic.seconds} s</dd></div><div><dt>Long pauses</dt><dd>{voiced.pauses}</dd></div><div><dt>Longest pause</dt><dd>{voiced.longest.toFixed(1)} s</dd></div></dl>
      <ul className="dots">{talkAdvice(voiced, topic.seconds).map((x) => <li key={x}>{x}</li>)}</ul></div>}
    <div className="panel"><h2>Mark yourself</h2>{MARKS.map((m, i) => <fieldset key={m}><legend>{m}</legend><div className="opts">{['Not yet', 'Partly', 'Yes'].map((name, k) => <label key={name}><input type="radio" name={`m${i}`} checked={marks[i] === k + 1} onChange={() => setMarks((old) => { const x = [...old]; x[i] = k + 1; return x })} /><span>{name}</span></label>)}</div></fieldset>)}
      <button className="primary" disabled={marks.filter(Boolean).length < MARKS.length} onClick={finish}>Save</button></div>
  </>
}

/** The voice reads the other person. The learner says their own lines, and then hears the whole conversation. */
function Role({ unit, course, onDone }: { unit: Unit; course: Course; onDone: () => void }) {
  const lines = unit.dialogue!.lines
  const [at, setAt] = useState(0)
  const [show, setShow] = useState(false)
  const [urls, setUrls] = useState<Record<number, string>>({})
  const [playing, setPlaying] = useState(-1)
  const began = useRef(Date.now()), sound = useRef<HTMLAudioElement>(undefined), alive = useRef(true), all = useRef(urls)
  all.current = urls
  useEffect(() => { alive.current = true; return () => { alive.current = false; sound.current?.pause(); Object.values(all.current).forEach((u) => URL.revokeObjectURL(u)) } }, [])
  const line = lines[at]
  useEffect(() => { setShow(false); if (line && !line.me) void playTalk([`b: ${line.text}`]) }, [at]) // eslint-disable-line
  const again = async () => {
    for (let i = 0; i < lines.length && alive.current; i++) {
      setPlaying(i)
      if (urls[i]) await new Promise<void>((done) => { const a = new Audio(urls[i]); sound.current = a; a.onended = a.onerror = () => done(); a.play().catch(() => done()) })
      else await playTalk([`${lines[i].me ? 'a' : 'b'}: ${lines[i].text}`])
    }
    if (alive.current) setPlaying(-1)
  }
  if (!line) return <>
    <div className="panel"><h2>The whole conversation</h2><ol className="role">{lines.map((x, i) => <li key={i} className={`${x.me ? 'me' : ''} ${playing === i ? 'on' : ''}`}>{x.text}</li>)}</ol>
      <button disabled={playing >= 0} onClick={() => void again()}><Icon name="sound" /> {playing >= 0 ? 'Playing...' : 'Play it with your voice'}</button><p className="quiet">Your recordings are deleted when you leave this page.</p></div>
    <button className="primary" onClick={() => { save(course, { kind: 'role', id: `role:${unit.id}`, title: unit.dialogue!.title, goal: 0, marks: [] }, (Date.now() - began.current) / 1000); onDone() }}>Save</button>
  </>
  return <div className="panel"><p className="quiet">Line {at + 1} of {lines.length}</p>
    <ol className="role">{lines.slice(Math.max(0, at - 2), at).map((x, i) => <li key={i} className={x.me ? 'me' : ''}>{x.text}</li>)}{!line.me && <li className="on">{line.text}</li>}</ol>
    {line.me ? <><h2>Your turn</h2><p>{line.cue}</p>{show ? <p className="english talk-line">{line.text}</p> : <button className="link" onClick={() => setShow(true)}>Show me the line</button>}
      <Say key={at} onTake={(t) => { if (t.url) setUrls((o) => ({ ...o, [at]: t.url! })) }} onNext={() => setAt(at + 1)} /></>
      : <div className="row"><Play text={line.text} big /><button className="primary" autoFocus onClick={() => { stop(); setAt(at + 1) }}>Next</button></div>}
  </div>
}
function Say({ onTake, onNext }: { onTake: (t: Take) => void; onNext: () => void }) {
  const rec = useRecorder(), sent = useRef<string>(undefined)
  useEffect(() => { if (rec.url && rec.blob && sent.current !== rec.url) { sent.current = rec.url; onTake({ url: rec.url, blob: rec.blob }) } }) // eslint-disable-line
  return <>
    <div className="row">{rec.state === 'recording' ? <button className="recording" onClick={() => void rec.stop()}><Icon name="mic" /> Stop</button> : <button onClick={() => void rec.start()}><Icon name="mic" /> {rec.url ? 'Record again' : 'Record'}</button>}
      <button className="primary" disabled={rec.state === 'recording'} onClick={onNext}>Next</button></div>
    {rec.state === 'blocked' && <p className="quiet">The microphone is not available. Say it aloud and go on.</p>}
    {rec.url && rec.state !== 'recording' && <audio controls src={rec.url} aria-label="Your recording" />}
  </>
}

/** Short sentences, one after another: hear it, say it, compare the length. */
function Echo({ lines, course, onDone }: { lines: string[]; course: Course; onDone: () => void }) {
  const [at, setAt] = useState(0)
  const [voice, setVoice] = useState(0)
  const [mine, setMine] = useState<Voiced>()
  const began = useRef(Date.now()), urls = useRef<string[]>([])
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), [])
  const hear = async () => { const from = performance.now(); if (await playTalk([`a: ${lines[at]}`])) setVoice(Math.max(0, (performance.now() - from) / 1000 - 0.35)) }
  useEffect(() => { setMine(undefined); setVoice(0); if (at < lines.length) void hear() }, [at]) // eslint-disable-line
  if (at >= lines.length) return <div className="panel"><h2>Six sentences done</h2><p>Copying whole sentences trains rhythm and linking, not only single sounds.</p><button className="primary" onClick={() => { save(course, { kind: 'echo', id: 'echo', title: 'Repeat after the voice', goal: 0, marks: [] }, (Date.now() - began.current) / 1000); onDone() }}>Save</button></div>
  const ratio = mine?.speaking && voice > 0.5 ? mine.speaking / voice : 0
  return <div className="panel"><p className="quiet">Sentence {at + 1} of {lines.length}</p><p className="english talk-line">{lines[at]}</p>
    <div className="row"><button onClick={() => void hear()}><Icon name="sound" /> Hear it</button><Play text={lines[at]} slow /></div>
    <Say key={at} onTake={(t) => { if (t.url) urls.current.push(t.url); if (t.blob) void measureBlob(t.blob).then(setMine) }} onNext={() => { stop(); setAt(at + 1) }} />
    {mine && <p role="status">{!mine.speaking ? 'No voice was heard. Try again a little louder.' : voice > 0.5 ? `The voice took ${voice.toFixed(1)} seconds. You took ${mine.speaking.toFixed(1)}. ${ratio > 1.4 ? 'Try to link the words together.' : ratio < 0.7 ? 'You can slow down a little.' : 'That is a very similar rhythm.'}` : `You spoke for ${mine.speaking.toFixed(1)} seconds.`}</p>}
  </div>
}
