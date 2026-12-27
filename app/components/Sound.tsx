import { desktop, touch } from '../core/device'
import { canPlay, play, useVoices } from '../core/voice'
import { Icon } from './Icon'

export function Play({ text, slow, big }: { text: string; slow?: boolean; big?: boolean }) {
  useVoices()
  if (!canPlay()) return null
  return (
    <button type="button" className={big ? 'round big' : 'round'} onClick={() => play(text, slow)} aria-label={slow ? 'Play slowly' : 'Play'}>
      {slow ? <span className="slow">½</span> : <Icon name="sound" />}
    </button>
  )
}
export function SoundNotice() {
  useVoices()
  if (canPlay()) return null
  return (
    <div className="notice">
      <Icon name="sound" />
      <p>{desktop ? 'This computer has no English voice yet, so listening questions are left out.' : touch ? 'No English voice was found on this phone, so listening questions are left out. On Android, install or update Speech Services by Google from the Play Store, then open the app again.' : 'No English voice was found in this browser, so listening questions are left out. Check the speech settings, or open the site in Microsoft Edge or Chrome.'} {desktop?.addVoice && <button className="link" onClick={desktop.addVoice}>Add a voice</button>}</p>
    </div>
  )
}
