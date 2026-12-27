import { device } from '#device'
import { useSyncExternalStore } from 'react'
import { COURSES } from '../content'
import { get } from './store'

/** Speech comes from the English voices already on the device. If there are none, the app says so. */
export interface Voice { id: string | number; name: string; lang: string; good?: boolean }
let voices: Voice[] = []
let version = 0
const subs = new Set<() => void>()
export function startVoices() {
  device.voices((list) => { voices = list.filter((v) => /^en\b/i.test(v.lang)); version++; subs.forEach((f) => f()) })
}
/** Redraw when voices arrive, which can be a moment after the app opens. */
export function useVoices(): number { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => version) }

export function wantedAccent(): string {
  const s = get()
  return s.settings.accent === 'auto' ? COURSES[s.course ?? 'pro'].accent : s.settings.accent
}
/** The best voice in the wanted accent, or any other English voice. */
export function voice(): Voice | undefined {
  const exact = voices.filter((v) => v.lang.toLowerCase() === wantedAccent().toLowerCase())
  const list = exact.length ? exact : voices
  return list.find((v) => v.good) ?? list[0]
}
export const canPlay = () => !!voice()
export const stop = () => device.hush()
export function play(text: string, slow = false) {
  const v = voice()
  device.hush()
  if (v) device.speak(text, v, get().settings.rate * (slow ? 0.6 : 1))
}
