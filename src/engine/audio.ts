import { useSyncExternalStore } from 'react'
import { COURSES } from '../content'
import { get } from './store'

/** Speech comes from the English voices already on the device. If there are none, the app says so. */
let voices: SpeechSynthesisVoice[] = []
const subs = new Set<() => void>()
let version = 0
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined
if (synth) {
  const refresh = () => { voices = synth.getVoices(); version++; subs.forEach((f) => f()) }
  refresh()
  synth.addEventListener?.('voiceschanged', refresh)
}
export function useAudio(): number { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => version) }

export function wantedAccent(): string {
  const s = get()
  return s.settings.accent === 'auto' ? COURSES[s.course ?? 'pro'].accent : s.settings.accent
}
export const accentOf = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-')
/** The best voice in the wanted accent, or any other English voice. */
export function voice(): SpeechSynthesisVoice | undefined {
  const english = voices.filter((v) => /^en\b/i.test(accentOf(v)))
  const exact = english.filter((v) => accentOf(v).toLowerCase() === wantedAccent().toLowerCase())
  const list = exact.length ? exact : english
  return list.find((v) => /natural|google|neural/i.test(v.name)) ?? list[0]
}
export const canPlay = () => !!voice()
export function stop() { synth?.cancel() }
export function play(text: string, slow = false) {
  stop()
  const v = voice()
  if (!v || !synth) return
  const u = new SpeechSynthesisUtterance(text)
  u.voice = v
  u.lang = v.lang
  u.rate = get().settings.rate * (slow ? 0.6 : 1)
  synth.speak(u)
}
