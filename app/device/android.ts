import { App } from '@capacitor/app'
import { SystemBars, SystemBarsStyle } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Preferences } from '@capacitor/preferences'
import { Share } from '@capacitor/share'
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import type { Device } from './types'

const quiet = (p: Promise<unknown>) => { p.catch(() => {}) }
const CHANNEL = 'practice'
const IDS = Array.from({ length: 7 }, (_, i) => ({ id: i + 1 }))

export const device: Device = {
  home: 'phone',
  keep(key, value) { quiet(Preferences.set({ key, value })) },
  async kept(key) { try { return (await Preferences.get({ key })).value } catch { return null } },

  // An Android web view has no speech of its own, so the phone's text-to-speech engine does the talking.
  voices(tell) {
    let found = false
    const read = async (tries: number): Promise<void> => {
      try {
        const { voices } = await TextToSpeech.getSupportedVoices()
        // The plugin picks a voice by its place in the full list, so keep that number.
        const list = voices.map((v, id) => ({ id, name: "this phone's voice", lang: v.lang.replace('_', '-'), good: v.localService }))
        if (list.length) { found = true; tell(list); return }
      } catch { /* the engine is still starting */ }
      if (tries > 0) { await new Promise((r) => setTimeout(r, 600)); return read(tries - 1) }
    }
    void read(12)
    // Someone may leave to install a voice and come back.
    quiet(App.addListener('resume', () => { if (!found) void read(3) }))
  },
  speak(text, voice, rate, pitch = 1) { return TextToSpeech.speak({ text, lang: voice.lang, voice: Number(voice.id), rate, pitch }).catch(() => {}) },
  hush() { quiet(TextToSpeech.stop()) },
  addVoice() { quiet(TextToSpeech.openInstall()) },

  canBuzz: true,
  buzz(kind) {
    quiet(kind === 'tap' ? Haptics.impact({ style: ImpactStyle.Light }) : kind === 'right' ? Haptics.impact({ style: ImpactStyle.Medium }) : Haptics.notification({ type: kind === 'win' ? NotificationType.Success : NotificationType.Error }))
  },
  async giveFile(name, text) {
    const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
    try { await Share.share({ title: name, files: [uri] }) } catch { /* closing the share sheet is not an error */ }
  },
  onBack(run) { quiet(App.addListener('backButton', run)) },
  leave() { quiet(App.exitApp()) },
  onHide(run) { quiet(App.addListener('pause', run)) },
  barText(color) { quiet(SystemBars.setStyle({ style: color === 'light' ? SystemBarsStyle.Dark : SystemBarsStyle.Light })) },

  reminders: {
    async allow() { try { return (await LocalNotifications.requestPermissions()).display === 'granted' } catch { return false } },
    async plan(list) {
      try {
        await LocalNotifications.cancel({ notifications: IDS })
        if (!list.length) return
        await LocalNotifications.createChannel({ id: CHANNEL, name: 'Practice reminders', importance: 3 })
        // Not exact on purpose: exact alarms would send people to a system settings page to allow them.
        await LocalNotifications.schedule({ notifications: list.map((r) => ({ id: r.id, title: r.title, body: r.body, channelId: CHANNEL, smallIcon: 'ic_stat_pencil', iconColor: '#2563EB', schedule: { at: r.at }, isExactNotification: false })) })
      } catch { /* permission was taken back */ }
    },
  },
}
