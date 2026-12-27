import { useEffect } from 'react'
import { Icon } from '../components/Icon'
import { Ruled, sizeFor } from '../components/Paper'
import { Play } from '../components/Sound'
import { sfx } from '../core/effects'
import { record } from '../core/store'
import { canPlay } from '../core/voice'
import { Frame, useAutoplay } from './Frame'
import type { StepProps } from './types'
import { useRecorder } from './useRecorder'

export function Speak({ step: { text, cue, say }, onDone }: StepProps<'speak'>) {
  const { state, url, start, stop } = useRecorder()
  useAutoplay(text)
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const rate = (ok: boolean) => { if (ok) sfx.right(0); else sfx.tap(); record('speaking', [], ok); onDone() }
  const model = canPlay()
  return (
    <Frame title="Say it aloud" actions={<><button onClick={() => rate(false)}>Needs practice</button><button className="primary" onClick={() => rate(true)}>Sounded close</button></>}>
      <Ruled size={sizeFor(text)}>{text}</Ruled>
      {cue && <p className="hint">{cue}</p>}
      {say && <div className="item-notes"><p>Say it: <b>{say}</b></p></div>}
      <div className="row">
        <Play text={text} big /><Play text={text} slow big />
        {state === 'recording' ? <button className="recording" onClick={() => void stop()}><Icon name="mic" /> Stop</button> : <button onClick={() => void start()}><Icon name="mic" /> {url ? 'Record again' : 'Record'}</button>}
      </div>
      {url && <audio controls src={url} aria-label="Your recording" />}
      <p className="hint">{state === 'blocked' ? 'The microphone is not available. Allow it in the settings, or say the line aloud without recording.' : model ? 'Listen, record yourself, then compare. Your recording stays on this device and is deleted when you move on.' : 'No English voice was found here, so record yourself and listen back for anything unclear.'}</p>
      <p><b>How did it go?</b> You are the judge here; the app does not score pronunciation.</p>
    </Frame>
  )
}
