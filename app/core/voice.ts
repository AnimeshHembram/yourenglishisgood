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
let turn = 0
export const stop = () => { turn++; device.hush() }
export function play(text: string, slow = false) {
  const v = voice()
  stop()
  if (v) void device.speak(text, v, get().settings.rate * (slow ? 0.6 : 1))
}
/** Read a script aloud, a different voice for each speaker. Resolves true at the end, false if it was stopped. */
export async function playTalk(lines: string[]): Promise<boolean> {
  const first = voice()
  stop()
  if (!first) return false
  const mine = turn
  const second = voices.find((v) => v.lang === first.lang && v.id !== first.id) ?? voices.find((v) => v.id !== first.id)
  for (const line of lines) {
    const b = line.startsWith('b: ')
    // With a single voice on the device, a lower pitch tells the speakers apart.
    await device.speak(line.slice(3), b && second ? second : first, 0.95, b && !second ? 0.75 : 1)
    if (turn !== mine) return false
    await new Promise((r) => setTimeout(r, 350))
    if (turn !== mine) return false
  }
  return true
}
