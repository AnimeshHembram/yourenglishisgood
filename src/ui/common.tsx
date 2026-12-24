import type { ReactNode } from 'react'
import { CODES, COURSES } from '../content'
import { canPlay, play, useAudio } from '../engine/audio'
import { setCourse, useStore } from '../engine/store'

const PATHS = {
  learn: 'M12 6.5C10 5 7 4.5 3.5 4.5v13c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-13C17 4.5 14 5 12 6.5zM12 6.5v13',
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  games: 'M7.5 6.5h9c2.4 0 3.9 1.5 4.3 4l.7 4.3c.4 2.9-2.7 4.2-4.4 2.2l-1.7-2H8.6l-1.7 2c-1.7 2-4.8.7-4.4-2.2l.7-4.3c.4-2.5 1.9-4 4.3-4zM8.5 9.2v3.6M6.7 11h3.6M15 12.2v.01M17.3 9.8v.01',
  settings: 'M10.2 5.2L10.5 2.5L13.5 2.5L13.8 5.2L15.5 5.9L17.6 4.2L19.8 6.4L18.1 8.5L18.8 10.2L21.5 10.5L21.5 13.5L18.8 13.8L18.1 15.5L19.8 17.6L17.6 19.8L15.5 18.1L13.8 18.8L13.5 21.5L10.5 21.5L10.2 18.8L8.5 18.1L6.4 19.8L4.2 17.6L5.9 15.5L5.2 13.8L2.5 13.5L2.5 10.5L5.2 10.2L5.9 8.5L4.2 6.4L6.4 4.2L8.5 5.9zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  sound: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12',
  menu: 'M4 6h16M4 12h16M4 18h16',
  star: 'M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17.1 6.7 20l1.1-6L3.4 9.8l6-.8z',
  trophy: 'M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.5 5M17 6h3c0 3-1 5-3.5 5M12 15v3M8 20h8',
  flame: 'M12.5 2.5c.5 3.6 5.7 5.8 5.7 11.2a6.2 6.2 0 0 1-12.4 0c0-2.3 1-4.1 2.3-5.4.2 1.6.8 2.6 1.9 3C9.7 8.2 10.3 5 12.5 2.5z',
  bolt: 'M13 3 5 13.5h6L10 21l8-10.5h-6z',
  revision: 'M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5',
  mistakes: 'M4 20h16M6 15.5 14.5 5l5 4L12 18.5H8.5zM10 11l5 4',
  flashcards: 'M4 8h11v12H4zM8 8V4h12v12h-5',
  mix: 'M4 7h3c5 0 5 10 10 10h3M4 17h3c1.5 0 2.5-1 3.3-2.2M13.7 9.2C14.5 8 15.5 7 17 7h3M18 4.5 20.5 7 18 9.5M18 14.5l2.5 2.5-2.5 2.5',
  match: 'M9 15l6-6M8 11l-2.5 2.5a3.5 3.5 0 0 0 5 5L13 16M16 13l2.5-2.5a3.5 3.5 0 0 0-5-5L11 8',
  scramble: 'M4 4h7v7H4zM13 13h7v7h-7zM14 4l6 6M20 4l-6 6M4 17h7M7.5 13.5v7',
  speed: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9.5 2h5',
  builder: 'M3 6h7v5H3zM13 6h8v5h-8zM3 14h11v5H3zM17 14h4v5h-4z',
  missing: 'M3 17h4M17 17h4M9 17h6M9.5 8a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 14v.01',
  listen: 'M5 14v-2a7 7 0 0 1 14 0v2M5 14h3v6H6a1 1 0 0 1-1-1zM19 14h-3v6h2a1 1 0 0 0 1-1z',
  trace: 'M4 20l1-4L16 5l3 3L8 19zM13 20h7',
  spelling: 'M3 7h18v10H3zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8',
  conversation: 'M4 5h12v8H9l-3 3v-3H4zM19 9h1v8h-2v3l-3-3H11',
  reading: 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  say: 'M12 4a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
  mic: 'M12 4a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4',
}
export type IconName = keyof typeof PATHS
export function Icon({ name, solid }: { name: IconName; solid?: boolean }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill={solid ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[name]} /></svg>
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
