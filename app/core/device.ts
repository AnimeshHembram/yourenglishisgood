import { spokenParts } from './check'
import type { Voice } from './voice'

export type UpdateState =
  | { kind: 'idle' | 'checking' | 'current' | 'offline' }
  | { kind: 'downloading'; percent: number }
  | { kind: 'ready'; version?: string }
export interface Updates { watch(tell: (s: UpdateState) => void): void; check(): void; install(): void }
/** What the desktop app offers the page. See desktop/preload.cjs. In a browser there is none. */
export interface Desktop {
  version: string
  /** A second copy of the progress, in a file next to the app's settings. */
  keep(text: string): void
  kept(): string | null
  /** Opens the system page where English voices can be added, where there is one. */
  addVoice?: () => void
  updates: Updates
}
declare global { interface Window { desktop?: Desktop } }
export const desktop = typeof window === 'undefined' ? undefined : window.desktop

export const touch = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent
/** An iPad calls itself a Mac, but a Mac has no touch screen. */
export const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch)

const synth = 'speechSynthesis' in globalThis ? speechSynthesis : undefined
export function watchVoices(tell: (list: Voice[]) => void) {
  if (!synth) return
  const read = () => tell(synth.getVoices().map((v) => ({ id: v.voiceURI, name: v.name, lang: v.lang.replace('_', '-'), good: /natural|google|neural/i.test(v.name) })))
  read()
  synth.addEventListener?.('voiceschanged', read)
}
export const hush = () => synth?.cancel()
/** Settles when the voice has finished, or was stopped. */
export function speak(text: string, voice: Voice, rate: number, pitch = 1): Promise<void> {
  if (!synth) return Promise.resolve()
  const v = synth.getVoices().find((x) => x.voiceURI === voice.id) ?? null
  const parts = spokenParts(text, Math.max(70, 150 * rate))
  return new Promise((done) => {
    // Some browsers never report the end, so stop waiting well after it should have come.
    const late = setTimeout(done, 4000 + (text.length * 130) / rate)
    const end = () => { clearTimeout(late); done() }
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part)
      u.voice = v
      u.lang = voice.lang
      u.rate = rate
      u.pitch = pitch
      u.onerror = end
      if (i === parts.length - 1) u.onend = end
      synth.speak(u)
    })
    if (!parts.length) end()
  })
}
/** Save a file: the desktop app asks where, a browser downloads it, and an iPhone offers its share sheet, because its installed apps have no downloads. */
export async function giveFile(name: string, text: string) {
  const file = new File([text], name, { type: 'application/json' })
  if (apple && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }) } catch (e) { if ((e as Error).name !== 'AbortError') throw e }
    return
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
}
