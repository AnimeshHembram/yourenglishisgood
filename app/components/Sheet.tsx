import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useBack } from '../core/back'

/** Slides up from the bottom on a phone and sits in the middle on a computer. Closes with Escape, Back or a tap outside. */
export function Sheet({ title, onClose, children, tone }: { title: string; onClose: () => void; children: ReactNode; tone?: 'tinted' }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useBack(onClose)
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={ref} className={`sheet ${tone ?? ''}`} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div><h2 id={id}>{title}</h2>{children}</div>
    </dialog>
  )
}
