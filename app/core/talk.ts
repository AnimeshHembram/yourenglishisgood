/* What a recording shows without understanding the words: how long someone spoke and where they stopped. Nothing leaves the device. */
export interface Voiced { total: number; speaking: number; /** Silences of 0.7 seconds or more between words. */ pauses: number; longest: number; begin: number }
const FRAME = 0.03, PAUSE = 0.7

export function measure(samples: Float32Array, rate: number): Voiced | undefined {
  const size = Math.round(rate * FRAME), n = Math.floor(samples.length / size)
  if (n < 5) return undefined
  const loud = Array.from({ length: n }, (_, i) => { let x = 0; for (let k = i * size; k < (i + 1) * size; k++) x += samples[k] * samples[k]; return Math.sqrt(x / size) })
  const sorted = [...loud].sort((a, b) => a - b), noise = sorted[Math.floor(n * 0.1)], peak = sorted[Math.floor(n * 0.95)]
  const total = samples.length / rate
  // Nobody spoke, or the microphone was off.
  if (peak < 0.008) return { total, speaking: 0, pauses: 0, longest: 0, begin: 0 }
  const limit = Math.min(noise + (peak - noise) * 0.15, peak * 0.5)
  const on = loud.map((x) => x > limit)
  const first = on.indexOf(true), last = on.lastIndexOf(true)
  let pauses = 0, longest = 0, silent = 0, quiet = 0
  for (let i = first; i <= last; i++) {
    if (!on[i]) { quiet++; continue }
    const gap = quiet * FRAME
    if (gap >= PAUSE) { pauses++; silent += gap; longest = Math.max(longest, gap) }
    quiet = 0
  }
  // Short gaps between words belong to speaking.
  return { total, speaking: (last - first + 1) * FRAME - silent, pauses, longest, begin: first * FRAME }
}
export async function measureBlob(blob: Blob): Promise<Voiced | undefined> {
  const Audio = globalThis.AudioContext ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Audio) return undefined
  const ctx = new Audio()
  try { const a = await ctx.decodeAudioData(await blob.arrayBuffer()); return measure(a.getChannelData(0), a.sampleRate) } catch { return undefined } finally { void ctx.close() }
}
/** Advice from the numbers alone. */
export function talkAdvice(v: Voiced, goal: number): string[] {
  const s = (n: number) => `${n.toFixed(1)} seconds`
  if (!v.speaking) return ['No voice was heard. Check that the right microphone is chosen and speak a little closer.']
  const out: string[] = []
  if (v.speaking < goal * 0.5) out.push(`You spoke for ${Math.round(v.speaking)} of ${goal} seconds. Add an example or a reason to each point.`)
  else if (v.speaking < goal * 0.8) out.push(`You spoke for ${Math.round(v.speaking)} seconds. One more detail would fill the time.`)
  else out.push(`You spoke for ${Math.round(v.speaking)} seconds, which is a full answer.`)
  if (v.begin > 3) out.push(`You waited ${s(v.begin)} before starting. A phrase such as "Well, let me think" gives you time.`)
  const often = v.pauses / Math.max(0.5, v.speaking / 60)
  if (v.longest >= 3) out.push(`Your longest silence was ${s(v.longest)}. Say what you are thinking about instead of stopping.`)
  else if (often > 10) out.push(`You stopped ${v.pauses} times. Try to pause at the end of an idea, not inside it.`)
  else out.push('Your speech ran on without long silences.')
  return out
}
