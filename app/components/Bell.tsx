import { useEffect, useRef, useState } from 'react'
import { useAccess } from '../core/access'
import { notices, type Notice } from '../core/notices'
import { sfx } from '../core/effects'
import { claim, useStore } from '../core/store'
import type { Course } from '../core/types'
import { Icon } from './Icon'
import { installUpdate, INSTALL_NOW, useUpdate } from './Updates'

const KEY = 'your-english-is-good:seen'
let kept: string[] = []
const read = (): string[] => { try { const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(x) ? x.filter((i) => typeof i === 'string') : [] } catch { return kept } }

/** The bell at the top right, on computers. Its number counts what has not been looked at yet. */
export function Bell({ course }: { course: Course }) {
  const s = useStore(), update = useUpdate(), plan = useAccess('plus.plan').open
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(read)
  /** What was new when the list was opened, so it stays marked while it is read. */
  const [fresh, setFresh] = useState<string[]>([])
  const [, tick] = useState(0)
  const box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null)

  // Words become due while the page is open.
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 60_000); return () => clearInterval(t) }, [])
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    window.addEventListener('keydown', key)
    document.addEventListener('pointerdown', away)
    document.addEventListener('focusin', away)
    return () => { window.removeEventListener('keydown', key); document.removeEventListener('pointerdown', away); document.removeEventListener('focusin', away) }
  }, [open])

  const list: Notice[] = [
    ...(update.kind === 'ready' ? [{ id: `update:${update.version ?? ''}`, icon: 'bolt' as const, title: update.version ? `Version ${update.version} is ready` : 'A new version is ready', text: `${INSTALL_NOW}. Your progress stays as it is.` }] : []),
    ...notices(s, course, { plan }),
  ]
  const count = list.filter((n) => !seen.includes(n.id)).length
  const toggle = () => {
    if (!open) {
      const ids = list.map((n) => n.id)
      setFresh(ids.filter((id) => !seen.includes(id)))
      kept = [...new Set([...seen, ...ids])].slice(-60)
      setSeen(kept)
      try { localStorage.setItem(KEY, JSON.stringify(kept)) } catch { /* they count as new next time */ }
    }
    setOpen(!open)
  }
  const inside = (n: Notice) => <><Icon name={n.icon} /><span><b>{n.title}{fresh.includes(n.id) && <i className="is-new"><span className="sr"> (new)</span></i>}</b><small>{n.text}</small></span></>
  return (
    <div className="bell" ref={box}>
      <button ref={button} aria-label={count ? `Notifications, ${count} new` : 'Notifications'} title="Notifications" aria-expanded={open} aria-controls="notices" onClick={toggle}><Icon name="bell" />{count > 0 && <b className="bell-count" aria-hidden="true">{count}</b>}</button>
      {open && <section id="notices" aria-label="Notifications">
        <h2>Notifications</h2>
        {list.length ? <ul>{list.map((n) => <li key={n.id}>{n.to ? <a href={`#/${n.to}`} onClick={() => setOpen(false)}>{inside(n)}</a> : <button className="bare" onClick={() => { if (n.quest) { claim(n.quest); sfx.reward(); button.current?.focus() } else installUpdate() }}>{inside(n)}</button>}</li>)}</ul>
          : <p>Nothing new. You are all caught up.</p>}
      </section>}
    </div>
  )
}
