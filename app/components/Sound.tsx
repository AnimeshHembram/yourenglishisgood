import { device } from '#device'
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
      <p>{device.home === 'phone' ? 'This phone has no English voice yet, so listening questions are left out.' : 'No English voice was found in this browser, so listening questions are left out. Check the speech settings, or open the site in Microsoft Edge or Chrome.'} {device.addVoice && <button className="link" onClick={device.addVoice}>Add a voice</button>}</p>
    </div>
  )
}
