import type { ReactNode } from 'react'
import { CODES, COURSES } from '../content'
import { canPlay, play, useAudio } from '../engine/audio'
import { setCourse, useStore } from '../engine/store'

const PATHS = {
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  games: 'M7 8h10a5 5 0 0 1 0 10c-2 0-2.6-2-5-2s-3 2-5 2A5 5 0 0 1 7 8zM8 11v4M6 13h4M16 12v.01M18 14v.01',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  sound: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  mic: 'M12 4a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
}
export function Icon({ name }: { name: keyof typeof PATHS }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[name]} /></svg>
}
/** A teacher's red-pen tick. */
export function Tick() {
  return <svg className="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13.5c1.8 1 3.2 3 4.2 5.5C11 12.5 15 7.5 21 4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
}
export function Play({ text, slow, big }: { text: string; slow?: boolean; big?: boolean }) {
  useAudio()
  if (!canPlay()) return null
  return (
    <button type="button" className={big ? 'round big' : 'round'} onClick={() => play(text, slow)} aria-label={slow ? 'Play slowly' : 'Play'}>
      {slow ? <span className="slow">½</span> : <Icon name="sound" />}
    </button>
  )
}
/** English written on the four ruled lines of a school handwriting book. */
export function Ruled({ children, size, as: As = 'p' }: { children: ReactNode; size?: 'letter' | 'word' | 'line'; as?: 'p' | 'div' }) {
  return <As className={`ruled ${size ?? 'word'}`}><span>{children}</span></As>
}
export const sizeFor = (s: string) => (s.length <= 2 ? 'letter' : s.length <= 16 ? 'word' : 'line')
export function Bar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.min(1, value) * 100)
  return <div className="bar" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>
}
export function Books() {
  const s = useStore()
  return (
    <div className="books" role="group" aria-label="Course">
      {CODES.map((c) => <button key={c} data-book={c} aria-pressed={s.course === c} onClick={() => setCourse(c)}>{COURSES[c].name}</button>)}
    </div>
  )
}
export function SoundNotice() {
  useAudio()
  if (canPlay()) return null
  return <p className="notice"><Icon name="sound" /><span>No English voice was found on this device, so listening questions are left out. Windows, Android, iPhone and Mac normally include one; check the speech settings, or open the app in Microsoft Edge.</span></p>
}
