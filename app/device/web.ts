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
  speak(text, voice, rate) {
    if (!synth) return
    const u = new SpeechSynthesisUtterance(text)
    u.voice = synth.getVoices().find((v) => v.voiceURI === voice.id) ?? null
    u.lang = voice.lang
    u.rate = rate
    synth.speak(u)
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
