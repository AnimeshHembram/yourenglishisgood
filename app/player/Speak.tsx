import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { Ruled, sizeFor } from '../components/Paper'
import { Play } from '../components/Sound'
import { sfx } from '../core/effects'
import { record } from '../core/store'
import { canPlay, stop } from '../core/voice'
import { Frame, useAutoplay } from './Frame'
import type { StepProps } from './types'

export function Speak({ step: { text, cue, say }, onDone }: StepProps<'speak'>) {
  const [state, setState] = useState<'idle' | 'recording' | 'done' | 'blocked'>('idle')
  const [url, setUrl] = useState<string>()
  const rec = useRef<MediaRecorder>(undefined)
  const alive = useRef(true)
  useAutoplay(text)
  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; if (rec.current?.state === 'recording') rec.current.stop() }
  }, [])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const start = async () => {
    stop()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive.current) { stream.getTracks().forEach((t) => t.stop()); return }
      const r = new MediaRecorder(stream)
      const parts: Blob[] = []
      r.ondataavailable = (e) => parts.push(e.data)
      r.onstop = () => { stream.getTracks().forEach((t) => t.stop()); if (alive.current) { setUrl(URL.createObjectURL(new Blob(parts, { type: r.mimeType }))); setState('done') } }
      rec.current = r
      r.start()
      setState('recording')
    } catch { setState('blocked') }
  }
  const rate = (ok: boolean) => { if (ok) sfx.right(0); else sfx.tap(); record('speaking', [], ok); onDone() }
  const model = canPlay()
  return (
    <Frame title="Say it aloud" actions={<><button onClick={() => rate(false)}>Needs practice</button><button className="primary" onClick={() => rate(true)}>Sounded close</button></>}>
      <Ruled size={sizeFor(text)}>{text}</Ruled>
      {cue && <p className="hint">{cue}</p>}
      {say && <div className="item-notes"><p>Say it: <b>{say}</b></p></div>}
      <div className="row">
        <Play text={text} big /><Play text={text} slow big />
        {state === 'recording' ? <button className="recording" onClick={() => rec.current?.stop()}><Icon name="mic" /> Stop</button> : <button onClick={start}><Icon name="mic" /> {url ? 'Record again' : 'Record'}</button>}
      </div>
      {url && <audio controls src={url} aria-label="Your recording" />}
      <p className="hint">{state === 'blocked' ? 'The microphone is not available. Allow it in the settings, or say the line aloud without recording.' : model ? 'Listen, record yourself, then compare. Your recording stays on this device and is deleted when you move on.' : 'No English voice was found here, so record yourself and listen back for anything unclear.'}</p>
      <p><b>How did it go?</b> You are the judge here; the app does not score pronunciation.</p>
    </Frame>
  )
}
