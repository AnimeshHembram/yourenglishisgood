import { useMemo, useRef, useState } from 'react'
import { accentOf, canPlay, play, useAudio, voice, wantedAccent } from '../engine/audio'
import { sfx } from '../engine/effects'
import { games } from '../engine/games'
import { blank, courseState, dayKey, didSaveFail, gameTotals, get, isState, replaceState, set, setSettings, useStore, type Accent } from '../engine/store'
import type { Course } from '../engine/types'
import { Books, Icon, SoundNotice, type IconName } from './common'
import type { Session } from './Player'

export type Start = (make: () => Session) => void
export interface PageProps { course: Course; start: Start; go: (page: string) => void }

export function Games({ course, start }: PageProps) {
  const s = useStore()
  const l = courseState(s)
  useAudio()
  const sound = canPlay()
  const groups = useMemo(() => games(course, l, sound), [course, l, sound])
  const played = new Map(gameTotals(s.log).map((g) => [g.key, g.rounds]))
  const join: Record<string, string> = { conversation: 'Conversations', reading: 'Reading' }
  return (
    <div className="page">
      <h1>Games</h1>
      <Books />
      <SoundNotice />
      {groups.map(([title, list], k) => (
        <section key={title} className="acts" data-hue={k}><h2>{title}</h2><ul>{list.map((g) => {
          const n = join[g.id] ? 0 : played.get(g.id) ?? 0
          return <li key={g.title}><button disabled={!!g.blocked} onClick={() => start(() => ({ title: join[g.id] ?? g.title, game: g.id, clock: g.clock, steps: g.steps() }))}><span className="badge"><Icon name={g.id as IconName} /></span><span><b>{g.title}</b><small>{g.blocked || g.about}</small>{n > 0 && <small className="played">Played {n} {n === 1 ? 'time' : 'times'}</small>}</span></button></li>
        })}</ul></section>
      ))}
    </div>
  )
}

function download(name: string, text: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const ACCENTS: [Accent, string][] = [['auto', 'Match the course'], ['en-US', 'American'], ['en-GB', 'British'], ['en-IN', 'Indian'], ['en-AU', 'Australian']]
const accentName = (code: string) => ACCENTS.find(([a]) => a.toLowerCase() === code.toLowerCase())?.[1] ?? code

export function Settings({ course, go }: PageProps) {
  const { settings: x } = useStore()
  useAudio()
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const [sure, setSure] = useState(false)
  const v = voice()
  const restore = async (f?: File) => {
    if (!f) return
    try { const j = JSON.parse(await f.text()); if (!isState(j)) throw 0; replaceState(j); setMsg('Progress restored.') } catch { setMsg('That file is not a backup from this app. Your progress was not changed.') }
  }
  return (
    <div className="page settings">
      <h1>Settings</h1>
      <section><h2>Course</h2><Books />
        {course.code === 'pro' && <p><button className="link" onClick={() => go('placement')}>Take the level test</button> to find where to start.</p>}
      </section>
      <section><h2>Learning</h2>
        <label className="set"><span><b>Daily goal</b></span><select value={x.goal} onChange={(e) => setSettings({ goal: Number(e.target.value) })}>{[10, 20, 40, 60].map((n) => <option key={n} value={n}>{n} answers</option>)}</select></label>
      </section>
      <section><h2>Voice and sounds</h2>
        <label className="set"><span><b>Game sounds</b></span><input type="checkbox" checked={x.effects} onChange={(e) => { setSettings({ effects: e.target.checked }); sfx.reward() }} /></label>
        <label className="set"><span><b>Accent</b></span><select value={x.accent} onChange={(e) => setSettings({ accent: e.target.value as Accent })}>{ACCENTS.map(([a, n]) => <option key={a} value={a}>{n}</option>)}</select></label>
        <label className="set"><span><b>Speaking speed</b></span><input type="range" min="0.5" max="1.2" step="0.05" value={x.rate} onChange={(e) => setSettings({ rate: Number(e.target.value) })} aria-valuetext={`${Math.round(x.rate * 100)}%`} /></label>
        {v ? <p>{accentOf(v).toLowerCase() !== wantedAccent().toLowerCase() && `This device has no ${accentName(wantedAccent())} voice, so another one is used. `}Using {v.name}. <button className="link" onClick={() => play('Your English is good.')}>Test it</button></p> : <SoundNotice />}
      </section>
      <section><h2>Display</h2>
        <label className="set"><span><b>Text size</b></span><input type="range" min="0.9" max="1.4" step="0.1" value={x.textSize} onChange={(e) => setSettings({ textSize: Number(e.target.value) })} aria-valuetext={`${Math.round(x.textSize * 100)}%`} /></label>
        <label className="set"><span><b>Theme</b></span><select value={x.theme} onChange={(e) => setSettings({ theme: e.target.value as typeof x.theme })}><option value="system">Match device</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
      </section>
      <section><h2>Your data</h2>
        <p>Progress is kept in this browser. There is no account, and nothing is uploaded. Save a backup to move to another browser or computer.</p>
        {didSaveFail() && <p className="notice">This browser is blocking storage, so progress will be lost when you close the page. Save a backup first.</p>}
        <div className="row start"><button onClick={() => download(`english-progress-${dayKey()}.json`, JSON.stringify(get()))}>Save backup</button><button onClick={() => file.current?.click()}>Restore backup</button>
          {sure ? <button className="danger" onClick={() => { set(blank); go('home') }}>Erase everything</button> : <button onClick={() => setSure(true)}>Erase progress</button>}</div>
        <input ref={file} type="file" accept="application/json" hidden onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = '' }} />
        <p role="status">{msg}</p>
      </section>
    </div>
  )
}
