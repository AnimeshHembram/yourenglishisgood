import { useRef, useState, type ReactNode } from 'react'
import type { PageProps } from '../app-types'
import { InstallCard } from '../components/Install'
import { CitySheet } from '../components/City'
import { WallSheet } from '../components/Wallpaper'
import { NameField } from '../components/NameField'
import { AboutApp } from '../components/Updates'
import { SoundNotice } from '../components/Sound'
import { Sheet } from '../components/Sheet'
import { TopBar } from '../components/TopBar'
import { PLANS_PAGE } from '../components/Plus'
import { enter, selling } from '../core/access'
import { running, useLicence } from '../core/licence'
import { PLUS } from '../plans'
import { Plans } from './Plans'
import { desktop, giveFile } from '../core/device'
import { canBuzz, sfx } from '../core/effects'
import { dayKey, didSaveFail, eraseAll, get, isState, replaceState, setSettings, useStore, type Accent } from '../core/store'
import { cityOf } from '../core/weather'
import { play, useVoices, voice, wantedAccent } from '../core/voice'

const ACCENTS: [Accent, string][] = [['auto', 'Match the course'], ['en-US', 'American'], ['en-GB', 'British'], ['en-IN', 'Indian'], ['en-AU', 'Australian']]
const accentName = (code: string) => ACCENTS.find(([a]) => a.toLowerCase() === code.toLowerCase())?.[1] ?? code
const Row = ({ name, children }: { name: string; children: ReactNode }) => <label className="set"><b>{name}</b>{children}</label>
const Switch = ({ on, set }: { on: boolean; set: (on: boolean) => void }) => <input type="checkbox" role="switch" checked={on} onChange={(e) => set(e.target.checked)} />

export function Settings(p: PageProps) { return selling && p.sub === 'plans' ? <Plans {...p} /> : <Options {...p} /> }

function Options({ course, go }: PageProps) {
  const plus = running(useLicence())
  const { settings: x, diary, licence } = useStore()
  const pages = Object.keys(diary).length
  useVoices()
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const [erasing, setErasing] = useState(false)
  const [diaryToo, setDiaryToo] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const [moving, setMoving] = useState(false)
  const city = cityOf(x.city)
  const v = voice()
  const restore = async (f?: File) => {
    if (!f) return
    try { const j: unknown = JSON.parse(await f.text()); if (!isState(j)) throw 0; replaceState(j); setMsg('Progress restored.') } catch { setMsg('That file is not a backup from this app. Your progress was not changed.') }
  }
  return (
    <div className="page settings">
      <TopBar title="Settings" />
      <InstallCard />
      {selling && <section><h2>Your plan</h2><Row name={plus ? `${PLUS.name} is on` : 'Free'}><button onClick={() => { window.location.hash = PLANS_PAGE.slice(1) }}>{plus ? 'See your plan' : `See ${PLUS.name}`}</button></Row></section>}
      <section><h2>Learning</h2>
        <Row name="Your name"><NameField /></Row>
        <Row name="Daily goal"><select value={x.goal} onChange={(e) => setSettings({ goal: Number(e.target.value) })}>{[10, 20, 40, 60].map((n) => <option key={n} value={n}>{n} answers</option>)}</select></Row>
        {course.code === 'pro' && <Row name="Hindi meanings, A0 to A2"><Switch on={x.hindi} set={(on) => setSettings({ hindi: on })} /></Row>}
        {course.code === 'pro' && <p><button className="link" onClick={() => go('placement')}>Take the level test</button> to find where to start.</p>}
      </section>
      <section><h2>Voice and sounds</h2>
        <Row name="Game sounds"><Switch on={x.effects} set={(on) => { setSettings({ effects: on }); sfx.reward() }} /></Row>
        {canBuzz && <Row name="Vibration"><Switch on={x.buzz} set={(on) => { setSettings({ buzz: on }); sfx.tap() }} /></Row>}
        <Row name="Accent"><select value={x.accent} onChange={(e) => setSettings({ accent: e.target.value as Accent })}>{ACCENTS.map(([a, n]) => <option key={a} value={a}>{n}</option>)}</select></Row>
        <Row name="Speaking speed"><input type="range" min="0.5" max="1.2" step="0.05" value={x.rate} onChange={(e) => setSettings({ rate: Number(e.target.value) })} aria-valuetext={`${Math.round(x.rate * 100)}%`} /></Row>
        {v ? <p>{v.lang.toLowerCase() === wantedAccent().toLowerCase() ? `Using ${v.name}. ` : `No ${accentName(wantedAccent())} voice was found, so ${v.name} is used with another accent. `}<button className="link" onClick={() => play('Your English is good.')}>Hear it</button></p> : <SoundNotice />}
      </section>
      <section><h2>Display</h2>
        <Row name="Text size"><input type="range" min="0.9" max="1.4" step="0.1" value={x.textSize} onChange={(e) => setSettings({ textSize: Number(e.target.value) })} aria-valuetext={`${Math.round(x.textSize * 100)}%`} /></Row>
        <Row name="Wallpaper"><button aria-haspopup="dialog" onClick={() => setChoosing(true)}>Choose</button></Row>
        <Row name="City for the weather"><button aria-haspopup="dialog" onClick={() => enter(['weather'], () => setMoving(true))}>{city?.name ?? 'Choose'}</button></Row>
        <Row name="Theme"><select value={x.theme} onChange={(e) => setSettings({ theme: e.target.value as typeof x.theme })}><option value="system">Match device</option><option value="light">Light</option><option value="dark">Dark</option></select></Row>
      </section>
      <section><h2>Your progress</h2>
        <p>{desktop ? 'Progress is kept on this computer.' : 'Progress is kept on this device, in this browser.'} There is no account, and your progress is never uploaded.{city && ` Only the location of ${city.name} is sent, to get its weather.`}</p>
        <p>To move it to another phone or computer, save a backup in one place and restore it in the other.{pages > 0 && ' The backup includes your diary, and anyone with the file can read it.'}{licence && ` It also holds your ${PLUS.name} key, so do not share the file.`}</p>
        {didSaveFail() && <p className="notice">Storage is blocked here, so progress will be lost when you close the page. Save a backup first.</p>}
        <div className="row start">
          <button onClick={() => void giveFile(`english-progress-${dayKey()}.json`, JSON.stringify(get())).catch(() => setMsg('The backup could not be saved. Try again.'))}>Save backup</button>
          <button onClick={() => file.current?.click()}>Restore backup</button>
          <button onClick={() => { setDiaryToo(false); setErasing(true) }}>Erase progress</button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = '' }} />
        <p role="status">{msg}</p>
      </section>
      <AboutApp />
      {moving && <CitySheet onClose={() => setMoving(false)} />}
      {choosing && <WallSheet onClose={() => setChoosing(false)} />}
      {erasing && <Sheet title="Erase progress?" onClose={() => setErasing(false)}>
        <p>Your streak, XP and lessons in all five courses will be gone. This cannot be undone.</p>
        {pages > 0 && <label className="set"><b>Erase my diary too ({pages} {pages === 1 ? 'page' : 'pages'})</b><input type="checkbox" role="switch" checked={diaryToo} onChange={(e) => setDiaryToo(e.target.checked)} /></label>}
        <button autoFocus onClick={() => setErasing(false)}>Keep my progress</button>
        <button className="danger" onClick={() => { eraseAll(diaryToo); go('home') }}>Erase progress</button>
      </Sheet>}
    </div>
  )
}
