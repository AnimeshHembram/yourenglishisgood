import type { Device } from './types'

const synth = 'speechSynthesis' in globalThis ? speechSynthesis : undefined
export const device: Device = {
  home: 'browser',
  keep() {},
  kept: async () => null,
  voices(tell) {
    if (!synth) return
    const read = () => tell(synth.getVoices().map((v) => ({ id: v.voiceURI, name: v.name, lang: v.lang.replace('_', '-'), good: /natural|google|neural/i.test(v.name) })))
    read()
    synth.addEventListener?.('voiceschanged', read)
  },
  speak(text, voice, rate, pitch = 1) {
    if (!synth) return Promise.resolve()
    const u = new SpeechSynthesisUtterance(text)
    u.voice = synth.getVoices().find((v) => v.voiceURI === voice.id) ?? null
    u.lang = voice.lang
    u.rate = rate
    u.pitch = pitch
    return new Promise((done) => {
      // Some browsers never report the end, so stop waiting well after it should have come.
      const late = setTimeout(done, 4000 + (text.length * 130) / rate)
      u.onend = u.onerror = () => { clearTimeout(late); done() }
      synth.speak(u)
    })
  },
  hush() { synth?.cancel() },
  canBuzz: false,
  buzz() {},
  async giveFile(name, text) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  },
  onBack() {},
  leave() {},
  onHide() {},
  barText() {},
}
