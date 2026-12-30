import { useCallback, useEffect, useRef, useState } from 'react'
import { stop as hush } from '../core/voice'

/** Records from the microphone. The recording lives in memory only, until the page moves on. */
export function useRecorder() {
  const [state, setState] = useState<'idle' | 'recording' | 'done' | 'blocked'>('idle')
  const [url, setUrl] = useState<string>()
  const [blob, setBlob] = useState<Blob>()
  const rec = useRef<MediaRecorder>(undefined)
  const alive = useRef(true)
  const finish = useRef<(url?: string) => void>(undefined)
  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; if (rec.current?.state === 'recording') rec.current.stop() }
  }, [])
  const start = useCallback(async () => {
    hush()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive.current) { stream.getTracks().forEach((t) => t.stop()); return }
      const r = new MediaRecorder(stream)
      const parts: Blob[] = []
      r.ondataavailable = (e) => parts.push(e.data)
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        const sound = new Blob(parts, { type: r.mimeType }), made = URL.createObjectURL(sound)
        if (!alive.current) { URL.revokeObjectURL(made); return }
        setUrl(made)
        setBlob(sound)
        setState('done')
        finish.current?.(made)
      }
      rec.current = r
      r.start()
      setState('recording')
    } catch { if (alive.current) setState('blocked') }
  }, [])
  /** Stop, and get the recording's address, or nothing if there is none. */
  const stop = useCallback(() => new Promise<string | undefined>((done) => {
    if (rec.current?.state !== 'recording') { done(undefined); return }
    finish.current = done
    rec.current.stop()
  }), [])
  return { state, url, blob, start, stop }
}
