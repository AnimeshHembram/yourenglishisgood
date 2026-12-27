import { useEffect, useMemo, useRef, useState } from 'react'
import { Confetti, Count } from '../components/Celebrate'
import { Icon, type IconName } from '../components/Icon'
import { Pip } from '../components/Pip'
import { Sheet } from '../components/Sheet'
import { useBack } from '../core/back'
import { sfx } from '../core/effects'
import { shuffle } from '../core/exercises'
import { dayKey, get, logSession, minutes, record } from '../core/store'
import type { Mock, TestPart, TestQuestion } from '../core/types'
import { canPlay, playTalk, stop } from '../core/voice'
import { useRecorder } from '../player/useRecorder'

type Of<K extends TestPart['kind']> = Extract<TestPart, { kind: K }>
/** What the learner did in one part. Answers are the words of the chosen option. */
interface Work { answers?: (string | undefined)[]; text?: string; recordings?: (string | undefined)[] }

const NAMES: Record<TestPart['kind'], [string, IconName]> = { listen: ['Listening', 'listen'], read: ['Reading', 'reading'], write: ['Writing', 'spelling'], speak: ['Speaking', 'say'] }
const partMinutes = (p: TestPart) => (p.kind === 'speak' ? Math.ceil(p.prompts.reduce((n, x) => n + (x.prep ?? 0) + x.seconds, 0) / 60) : p.minutes)
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
export const countWords = (t: string) => t.trim().split(/\s+/).filter(Boolean).length
const draftKey = (m: Mock, i: number) => `your-english-is-good:draft:${m.id}:${i}`
const draft = {
  get(k: string) { try { return localStorage.getItem(k) ?? '' } catch { return '' } },
  set(k: string, v: string) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k) } catch { /* the text is still on the page */ } },
}

/** Seconds left, counted from the clock on the wall so a sleeping tab does not gain time. */
function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    if (!running) return
    const until = Date.now() + seconds * 1000
    setLeft(seconds)
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((until - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) { clearInterval(t); end.current() }
    }, 250)
    return () => clearInterval(t)
  }, [seconds, running])
  return left
}

export function Test({ mock, onClose: close }: { mock: Mock; onClose: () => void }) {
  const guarded = useRef(false)
  const onClose = () => { if (guarded.current) window.history.go(-2); else close() }
  const [at, setAt] = useState(-1)
  const [begun, setBegun] = useState(false)
  const [work, setWork] = useState<Work[]>([])
  const [leaving, setLeaving] = useState(false)
  const started = useRef(Date.now())
  const over = at >= mock.parts.length
  const running = at >= 0 && !over
  const part = mock.parts[at]
  const back = () => (running ? setLeaving(true) : onClose())
  useBack(back)
  useEffect(() => stop, [at, begun])
  // The browser's back button asks first too: one extra step in the history catches it.
  useEffect(() => {
    if (!running) return
    if (!guarded.current) { guarded.current = true; window.history.pushState(null, '', window.location.href) }
    const caught = () => { window.history.pushState(null, '', window.location.href); setLeaving(true) }
    window.addEventListener('popstate', caught)
    return () => window.removeEventListener('popstate', caught)
  }, [running])
  useEffect(() => {
    if (!running) return
    const ask = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [running])
  useEffect(() => { window.scrollTo(0, 0) }, [at, begun])
  // Recordings are dropped as soon as the test page closes.
  const all = useRef(work)
  all.current = work
  useEffect(() => () => all.current.forEach((w) => w?.recordings?.forEach((u) => { if (u) URL.revokeObjectURL(u) })), [])
  const finish = (w: Work) => { setWork((old) => { const next = [...old]; next[at] = w; return next }); setBegun(false); setAt(at + 1) }

  if (over) return <Results mock={mock} work={work} seconds={Math.round((Date.now() - started.current) / 1000)} onClose={onClose} />
  return (
    <main className="test">
      {leaving && <Sheet title="Leave the test?" onClose={() => setLeaving(false)}>
        <p>Your answers so far will not be marked. Anything you wrote is kept for next time.</p>
        <button className="primary" autoFocus onClick={() => setLeaving(false)}>Keep going</button>
        <button onClick={onClose}>Leave</button>
      </Sheet>}
      {at < 0 ? (
        <div className="test-page">
          <button className="round" aria-label="Back" onClick={onClose}><Icon name="close" /></button>
          <h1>{mock.title}</h1>
          <ol className="parts">{mock.parts.map((p) => <li key={p.kind}><span className="badge"><Icon name={NAMES[p.kind][1]} /></span><span><b>{NAMES[p.kind][0]}</b><small>{p.kind === 'speak' && p.title === 'Speaking' ? '' : `${p.title}, `}{p.kind === 'speak' ? `${p.prompts.length} questions, ` : ''}about {partMinutes(p)} minutes</small></span></li>)}</ol>
          <ul className="rules">
            <li>Each part has its own clock. You can finish a part early.</li>
            <li>Listening and reading are marked for you. For writing and speaking you get a model answer and a checklist.</li>
            <li>This is a short practice version, so it does not give an official score.</li>
          </ul>
          <button className="primary wide" autoFocus onClick={() => { started.current = Date.now(); setAt(0) }}>Start the test</button>
        </div>
      ) : !begun ? (
        <div className="test-page centre">
          <button className="round" aria-label="Leave" onClick={back}><Icon name="close" /></button>
          <span className="badge huge"><Icon name={NAMES[part.kind][1]} /></span>
          <p className="quiet">Part {at + 1} of {mock.parts.length}</p>
          <h1>{NAMES[part.kind][0]}</h1>
          <p className="lead">{BRIEF[part.kind](part)}</p>
          <button className="primary wide" autoFocus onClick={() => setBegun(true)}>Begin</button>
        </div>
      ) : part.kind === 'speak' ? <Speaking key={at} part={part} onLeave={back} onDone={finish} />
        : <Timed key={at} mock={mock} index={at} part={part} onLeave={back} onDone={finish} />}
    </main>
  )
}
const BRIEF: Record<TestPart['kind'], (p: TestPart) => string> = {
  listen: () => (canPlay() ? 'You will hear the recording once. Read the questions while you listen, and answer as you go.' : 'There is no English voice on this device, so you will read the script instead.'),
  read: () => 'Read the text and answer the questions. You can change your answers until you finish.',
  write: (p) => `Write at least ${(p as Of<'write'>).words} words. Your text is saved while you type.`,
  speak: () => 'Answer each question aloud. Your voice is recorded on this device only, so you can listen back at the end. Allow the microphone when asked.',
}

/** Listening, reading and writing: one page, one clock. */
function Timed({ mock, index, part, onLeave, onDone }: { mock: Mock; index: number; part: Of<'listen'> | Of<'read'> | Of<'write'>; onLeave: () => void; onDone: (w: Work) => void }) {
  const key = draftKey(mock, index)
  const [answers, setAnswers] = useState<(string | undefined)[]>([])
  const [text, setText] = useState(() => (part.kind === 'write' ? draft.get(key) : ''))
  const [sure, setSure] = useState(false)
  const done = () => onDone(part.kind === 'write' ? { text } : { answers })
  const left = useCountdown(part.minutes * 60, true, done)
  const missing = part.kind === 'write' ? 0 : part.questions.length - answers.filter(Boolean).length
  const n = countWords(text)
  return <>
    <header className="test-bar">
      <button className="round" aria-label="Leave" onClick={onLeave}><Icon name="close" /></button>
      <b>{NAMES[part.kind][0]}</b>
      <span className={`timer ${left <= 60 ? 'low' : ''}`} role="timer" aria-label={`${Math.ceil(left / 60)} minutes left`}><Icon name="speed" />{clock(left)}</span>
      <button className="primary" onClick={() => (missing || (part.kind === 'write' && n < part.words) ? setSure(true) : done())}>Finish</button>
    </header>
    {sure && <Sheet title="Finish this part?" onClose={() => setSure(false)}>
      <p>{part.kind === 'write' ? `You have written ${n} of ${part.words} words.` : `${missing} ${missing === 1 ? 'question has' : 'questions have'} no answer yet. A guess never costs you marks.`}</p>
      <button className="primary" autoFocus onClick={() => setSure(false)}>Go back</button>
      <button onClick={done}>Finish anyway</button>
    </Sheet>}
    <div className={`test-work ${part.kind}`}>
      <section className="source">
        <h1>{part.title}</h1>
        {part.kind === 'listen' && <Recording part={part} />}
        {part.kind === 'read' && part.text.map((t) => <p key={t}>{t}</p>)}
        {part.kind === 'write' && <TaskText part={part} />}
      </section>
      {part.kind === 'write' ? (
        <section className="writing">
          <textarea aria-label="Your answer" autoFocus value={text} onChange={(e) => { setText(e.target.value); draft.set(key, e.target.value) }} placeholder="Write your answer here" />
          <p className={n >= part.words ? 'enough' : ''} role="status">{n} of {part.words} words</p>
        </section>
      ) : <Questions list={part.questions} answers={answers} onPick={(i, a) => setAnswers((old) => { const next = [...old]; next[i] = a; return next })} />}
    </div>
  </>
}
function TaskText({ part }: { part: Of<'write'> }) {
  return <>
    {part.task.map((t) => <p key={t}>{t}</p>)}
    {part.table && <div className="scroll"><table><thead><tr>{part.table[0].map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{part.table.slice(1).map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody></table></div>}
  </>
}
function Script({ lines }: { lines: string[] }) {
  const two = lines.some((l) => l.startsWith('b: '))
  return <ol className={two ? 'script' : 'script one'}>{lines.map((l, i) => <li key={i} className={l[0]}>{l.slice(3)}</li>)}</ol>
}
function Recording({ part }: { part: Of<'listen'> }) {
  const [state, setState] = useState<'ready' | 'playing' | 'done'>('ready')
  const voice = useRef(canPlay()).current
  if (!voice) return <><p>{part.intro}</p><Script lines={part.lines} /></>
  return <>
    <p>{part.intro}</p>
    <button className={`primary play ${state}`} disabled={state !== 'ready'} onClick={() => { setState('playing'); void playTalk(part.lines).then(() => setState('done')) }}><Icon name="sound" />{state === 'ready' ? 'Play the recording' : state === 'playing' ? 'Playing' : 'Finished'}</button>
    <p className="quiet">{state === 'ready' ? 'Read the questions first. The recording plays once.' : state === 'done' ? 'You can hear it again, and read the script, with your results.' : 'Answer while you listen.'}</p>
  </>
}
function Questions({ list, answers, onPick }: { list: TestQuestion[]; answers: (string | undefined)[]; onPick: (i: number, answer: string) => void }) {
  // Mixed once, so nothing moves while the learner is thinking.
  const mixed = useMemo(() => list.map((q) => (q.options.includes('Not Given') ? ['True', 'False', 'Not Given'] : shuffle(q.options))), [list])
  return <section className="questions">{list.map((q, i) => (
    <fieldset key={q.q}>
      <legend>{i + 1}. {q.q}</legend>
      {mixed[i].map((o) => <label key={o}><input type="radio" name={`q${i}`} checked={answers[i] === o} onChange={() => { sfx.tap(); onPick(i, o) }} /><span>{o}</span></label>)}
    </fieldset>
  ))}</section>
}

function Speaking({ part, onLeave, onDone }: { part: Of<'speak'>; onLeave: () => void; onDone: (w: Work) => void }) {
  const [i, setI] = useState(0)
  const kept = useRef<(string | undefined)[]>([])
  const next = (url?: string) => { kept.current[i] = url; if (i + 1 < part.prompts.length) setI(i + 1); else onDone({ recordings: kept.current }) }
  return <Prompt key={i} prompt={part.prompts[i]} label={`Question ${i + 1} of ${part.prompts.length}`} onLeave={onLeave} onNext={next} />
}
function Prompt({ prompt, label, onLeave, onNext }: { prompt: Of<'speak'>['prompts'][number]; label: string; onLeave: () => void; onNext: (url?: string) => void }) {
  const [phase, setPhase] = useState<'ready' | 'prep' | 'answer'>('ready')
  const rec = useRecorder()
  const moved = useRef(false)
  const next = async () => { if (moved.current) return; moved.current = true; sfx.tap(); onNext(await rec.stop()) }
  const answer = async () => { setPhase('answer'); await rec.start() }
  const prep = useCountdown(prompt.prep ?? 0, phase === 'prep', () => void answer())
  // The clock waits for the question about the microphone.
  const talk = useCountdown(prompt.seconds, phase === 'answer' && rec.state !== 'idle', () => void next())
  useEffect(() => { if (canPlay()) void playTalk([`a: ${prompt.q}`]) }, [prompt])
  return <>
    <header className="test-bar">
      <button className="round" aria-label="Leave" onClick={onLeave}><Icon name="close" /></button>
      <b>{label}</b>
      <span className={`timer ${phase === 'answer' && talk <= 10 ? 'low' : ''}`} role="timer"><Icon name="speed" />{clock(phase === 'prep' ? prep : phase === 'answer' ? talk : prompt.prep ?? prompt.seconds)}</span>
    </header>
    <div className="test-page centre">
      <Pip mood={phase === 'prep' ? 'think' : phase === 'answer' ? 'cheer' : 'happy'} size={96} />
      <h1 className="ask">{prompt.q}</h1>
      <p className="lead" role="status">{phase === 'ready' ? (prompt.prep ? `You have ${clock(prompt.prep)} to prepare and up to ${clock(prompt.seconds)} to talk.` : `You have ${prompt.seconds} seconds to answer.`) : phase === 'prep' ? 'Prepare now. A few notes on paper help.' : rec.state === 'recording' ? 'Recording. Speak now.' : rec.state === 'blocked' ? 'The microphone is not available. Answer aloud anyway; the clock is running.' : 'Allow the microphone to begin.'}</p>
      {phase === 'answer' ? <button className="primary wide" onClick={() => void next()}>I have finished</button>
        : phase === 'prep' ? <button className="primary wide" onClick={() => void answer()}>Answer now</button>
        : <button className="primary wide" autoFocus onClick={() => { stop(); if (prompt.prep) setPhase('prep'); else void answer() }}><Icon name={prompt.prep ? 'speed' : 'mic'} />{prompt.prep ? 'Start preparing' : 'Answer'}</button>}
    </div>
  </>
}

function Results({ mock, work, seconds, onClose }: { mock: Mock; work: Work[]; seconds: number; onClose: () => void }) {
  const marked = mock.parts.flatMap((p, i) => (p.kind === 'listen' || p.kind === 'read' ? [{ p, right: p.questions.filter((q, k) => work[i]?.answers?.[k] === q.options[0]).length }] : []))
  const right = marked.reduce((n, m) => n + m.right, 0)
  const total = marked.reduce((n, m) => n + m.p.questions.length, 0)
  const before = useRef(get().points)
  const saved = useRef(false)
  const [xp, setXp] = useState(0)
  useEffect(() => {
    if (saved.current) return
    saved.current = true
    mock.parts.forEach((p, i) => {
      if (p.kind === 'listen' || p.kind === 'read') p.questions.forEach((q, k) => record(p.kind === 'listen' ? 'listening' : 'reading', [], work[i]?.answers?.[k] === q.options[0]))
      // Writing and speaking count for having been done, not for being right.
      else if (p.kind === 'write' && countWords(work[i]?.text ?? '') >= p.words) record('writing', [], true)
      else if (p.kind === 'speak' && work[i]?.recordings?.some(Boolean)) record('speaking', [], true)
      if (p.kind === 'write') draft.set(draftKey(mock, i), '')
    })
    logSession({ id: Date.now() + Math.random(), day: dayKey(), course: mock.course, kind: 'game', key: `test:${mock.id}`, title: mock.title, right, total, seconds, done: true })
    setXp(get().points - before.current)
    sfx.finish()
  }, []) // eslint-disable-line
  return (
    <main className="test results">
      <Confetti />
      <div className="test-page">
        <div className="centre-block"><Pip mood="cheer" size={110} /><h1>Test finished!</h1></div>
        <dl className="prizes">
          <div className="xp"><dt>XP earned</dt><dd><Icon name="bolt" solid /><Count to={xp} /></dd></div>
          {marked.map((m) => <div key={m.p.kind} className="acc"><dt>{NAMES[m.p.kind][0]}</dt><dd>{m.right}/{m.p.questions.length}</dd></div>)}
          <div className="time"><dt>Time</dt><dd>{minutes(seconds)}</dd></div>
        </dl>
        <h2>Look through your answers</h2>
        {mock.parts.map((p, i) => (
          <details key={i} open={i === 0}>
            <summary><Icon name={NAMES[p.kind][1]} /><b>{NAMES[p.kind][0]}</b><span>{p.title}</span></summary>
            <div className="review">
              {p.kind === 'listen' && <ListenAgain part={p} />}
              {(p.kind === 'listen' || p.kind === 'read') && <>
                <ol className="marks">{p.questions.map((q, k) => {
                  const mine = work[i]?.answers?.[k]
                  const ok = mine === q.options[0]
                  return <li key={q.q} className={ok ? 'yes' : 'no'}><b>{k + 1}. {q.q}</b><span><Icon name={ok ? 'check' : 'close'} /> {ok ? mine : <>{mine ? <>You chose: {mine}. </> : 'No answer. '}<strong>Answer: {q.options[0]}</strong></>}</span></li>
                })}</ol>
                <details className="inner"><summary>{p.kind === 'listen' ? 'Read the script' : 'Read the text again'}</summary>{p.kind === 'listen' ? <Script lines={p.lines} /> : p.text.map((t) => <p key={t}>{t}</p>)}</details>
              </>}
              {p.kind === 'write' && <>
                <TaskText part={p} />
                <h3>Your answer, {countWords(work[i]?.text ?? '')} words</h3>
                <div className="paper">{work[i]?.text || 'You did not write anything this time.'}</div>
                <Checklist list={p.checklist} />
                <h3>A model answer</h3>
                <div className="paper">{p.model.join('\n\n')}</div>
              </>}
              {p.kind === 'speak' && <>
                <ol className="marks">{p.prompts.map((q, k) => <li key={q.q}><b>{k + 1}. {q.q}</b>{work[i]?.recordings?.[k] ? <audio controls src={work[i].recordings![k]} aria-label={`Your answer to question ${k + 1}`} /> : <span>Not recorded.</span>}<details className="inner"><summary>Read a model answer</summary><p>{q.model}</p></details></li>)}</ol>
                <Checklist list={p.checklist} />
                <p className="quiet">Your recordings are deleted when you leave this page.</p>
              </>}
            </div>
          </details>
        ))}
        <button className="primary wide" onClick={onClose}>Done</button>
      </div>
    </main>
  )
}
function ListenAgain({ part }: { part: Of<'listen'> }) {
  const [on, setOn] = useState(false)
  useEffect(() => stop, [])
  if (!canPlay()) return null
  return <button onClick={() => { if (on) { stop(); setOn(false) } else { setOn(true); void playTalk(part.lines).then((end) => { if (end) setOn(false) }) } }}><Icon name={on ? 'close' : 'sound'} />{on ? 'Stop' : 'Listen again'}</button>
}
function Checklist({ list }: { list: string[] }) {
  return <><h3>Check it yourself</h3><ul className="checks">{list.map((c) => <li key={c}><label><input type="checkbox" /><span>{c}</span></label></li>)}</ul></>
}
