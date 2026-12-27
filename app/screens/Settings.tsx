import { device } from '#device'
import { useRef, useState, type ReactNode } from 'react'
import type { PageProps } from '../app-types'
import { SoundNotice } from '../components/Sound'
import { Sheet } from '../components/Sheet'
import { TopBar } from '../components/TopBar'
import { sfx } from '../core/effects'
import { dayKey, didSaveFail, eraseAll, get, isState, replaceState, setSettings, useStore, type Accent } from '../core/store'
import { play, useVoices, voice, wantedAccent } from '../core/voice'

const ACCENTS: [Accent, string][] = [['auto', 'Match the course'], ['en-US', 'American'], ['en-GB', 'British'], ['en-IN', 'Indian'], ['en-AU', 'Australian']]
const accentName = (code: string) => ACCENTS.find(([a]) => a.toLowerCase() === code.toLowerCase())?.[1] ?? code
const Row = ({ name, children }: { name: string; children: ReactNode }) => <label className="set"><b>{name}</b>{children}</label>
const Switch = ({ on, set }: { on: boolean; set: (on: boolean) => void }) => <input type="checkbox" role="switch" checked={on} onChange={(e) => set(e.target.checked)} />

export function Settings({ course, go }: PageProps) {
  const { settings: x } = useStore()
  useVoices()
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const [erasing, setErasing] = useState(false)
  const [refused, setRefused] = useState(false)
  const v = voice()
  const restore = async (f?: File) => {
    if (!f) return
    try { const j: unknown = JSON.parse(await f.text()); if (!isState(j)) throw 0; replaceState(j); setMsg('Progress restored.') } catch { setMsg('That file is not a backup from this app. Your progress was not changed.') }
  }
  const remind = async (on: boolean) => {
    const ok = !on || (await device.reminders!.allow())
    setRefused(!ok)
    setSettings({ reminder: { ...x.reminder, on: on && ok } })
  }
  return (
    <div className="page settings">
      <TopBar title="Settings" />
      <section><h2>Learning</h2>
        <Row name="Daily goal"><select value={x.goal} onChange={(e) => setSettings({ goal: Number(e.target.value) })}>{[10, 20, 40, 60].map((n) => <option key={n} value={n}>{n} answers</option>)}</select></Row>
        {device.reminders && <Row name="Daily reminder"><Switch on={x.reminder.on} set={(on) => void remind(on)} /></Row>}
        {device.reminders && x.reminder.on && <Row name="Remind me at"><input type="time" value={x.reminder.time} onChange={(e) => { if (e.target.value) setSettings({ reminder: { on: true, time: e.target.value } }) }} /></Row>}
        {refused && <p role="status">Notifications are turned off for this app. Allow them in the phone's settings, then try again.</p>}
        {course.code === 'pro' && <Row name="Hindi meanings, A0 to A2"><Switch on={x.hindi} set={(on) => setSettings({ hindi: on })} /></Row>}
        {course.code === 'pro' && <p><button className="link" onClick={() => go('placement')}>Take the level test</button> to find where to start.</p>}
      </section>
      <section><h2>Voice and sounds</h2>
        <Row name="Game sounds"><Switch on={x.effects} set={(on) => { setSettings({ effects: on }); sfx.reward() }} /></Row>
        {device.canBuzz && <Row name="Vibration"><Switch on={x.buzz} set={(on) => { setSettings({ buzz: on }); sfx.tap() }} /></Row>}
        <Row name="Accent"><select value={x.accent} onChange={(e) => setSettings({ accent: e.target.value as Accent })}>{ACCENTS.map(([a, n]) => <option key={a} value={a}>{n}</option>)}</select></Row>
        <Row name="Speaking speed"><input type="range" min="0.5" max="1.2" step="0.05" value={x.rate} onChange={(e) => setSettings({ rate: Number(e.target.value) })} aria-valuetext={`${Math.round(x.rate * 100)}%`} /></Row>
        {v ? <p>{v.lang.toLowerCase() === wantedAccent().toLowerCase() ? `Using ${v.name}. ` : `No ${accentName(wantedAccent())} voice was found, so ${v.name} is used with another accent. `}<button className="link" onClick={() => play('Your English is good.')}>Hear it</button></p> : <SoundNotice />}
      </section>
      <section><h2>Display</h2>
        <Row name="Text size"><input type="range" min="0.9" max="1.4" step="0.1" value={x.textSize} onChange={(e) => setSettings({ textSize: Number(e.target.value) })} aria-valuetext={`${Math.round(x.textSize * 100)}%`} /></Row>
        <Row name="Theme"><select value={x.theme} onChange={(e) => setSettings({ theme: e.target.value as typeof x.theme })}><option value="system">Match device</option><option value="light">Light</option><option value="dark">Dark</option></select></Row>
      </section>
      <section><h2>Your progress</h2>
        <p>{device.home === 'phone' ? "Progress is kept on this phone. The app has no account and no server. If your phone's own Google backup is on, it may include it." : 'Progress is kept in this browser. There is no account, and nothing is uploaded.'}</p>
        <p>To move between the website and the Android app, save a backup on one and restore it on the other.</p>
        {didSaveFail() && <p className="notice">Storage is blocked here, so progress will be lost when you close the page. Save a backup first.</p>}
        <div className="row start">
          <button onClick={() => void device.giveFile(`english-progress-${dayKey()}.json`, JSON.stringify(get())).catch(() => setMsg('The backup could not be saved. Try again.'))}>Save backup</button>
          <button onClick={() => file.current?.click()}>Restore backup</button>
          <button onClick={() => setErasing(true)}>Erase progress</button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = '' }} />
        <p role="status">{msg}</p>
      </section>
      {erasing && <Sheet title="Erase everything?" onClose={() => setErasing(false)}>
        <p>Your streak, XP and lessons in all five courses will be gone. This cannot be undone.</p>
        <button autoFocus onClick={() => setErasing(false)}>Keep my progress</button>
        <button className="danger" onClick={() => { eraseAll(); go('home') }}>Erase everything</button>
      </Sheet>}
    </div>
  )
}
