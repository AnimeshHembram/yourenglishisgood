import { touch } from './device'
import { get } from './store'

/** Short sounds made on the spot, so there are no files to load. */
let ctx: AudioContext | undefined
function notes(list: [hz: number, at: number, length: number][], type: OscillatorType, volume: number) {
  if (!get().settings.effects || typeof AudioContext === 'undefined') return
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    for (const [hz, at, length] of list) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at
      o.type = type
      o.frequency.value = hz
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(volume, t + 0.015)
      g.gain.exponentialRampToValueAtTime(0.0001, t + length)
      o.connect(g).connect(ctx.destination)
      o.start(t)
      o.stop(t + length)
    }
  } catch { /* no sound is fine */ }
}
/** A short tap you can feel. iPhones do not offer this to web apps. */
export const canBuzz = touch && typeof navigator !== 'undefined' && 'vibrate' in navigator
const buzz = (...pattern: number[]) => { if (canBuzz && get().settings.buzz) navigator.vibrate(pattern) }
export const sfx = {
  /** The pitch climbs with the number of right answers in a row. */
  right: (combo: number) => { const k = 2 ** (Math.min(combo, 8) / 12); notes([[587 * k, 0, 0.14], [880 * k, 0.09, 0.25]], 'sine', 0.16); buzz(18) },
  wrong: () => { notes([[233, 0, 0.16], [185, 0.12, 0.26]], 'triangle', 0.16); buzz(40, 60, 40) },
  finish: () => { notes([[523, 0, 0.2], [659, 0.11, 0.2], [784, 0.22, 0.2], [1047, 0.33, 0.5]], 'sine', 0.15); buzz(30, 50, 30, 50, 60) },
  reward: () => { notes([[988, 0, 0.12], [1319, 0.08, 0.35]], 'square', 0.05); buzz(30, 50, 30) },
  tap: () => { notes([[440, 0, 0.05]], 'sine', 0.06); buzz(8) },
}
