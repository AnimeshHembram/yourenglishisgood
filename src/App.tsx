import { useCallback, useEffect, useRef, useState } from 'react'
import { COURSES } from './content'
import { courseStage, courseState, levelOf, useStore } from './engine/store'
import type { Course } from './engine/types'
import { Icon } from './ui/common'
import { Dashboard, Learner } from './ui/Home'
import { Games, Settings } from './ui/pages'
import { Player, type Session } from './ui/Player'
import { Placement, Welcome } from './ui/Welcome'

const PAGES = { home: Dashboard, learn: Learner, games: Games, settings: Settings }
type Page = keyof typeof PAGES
const NAV: [Page, string][] = [['home', 'Dashboard'], ['learn', 'Learner'], ['games', 'Games'], ['settings', 'Settings']]
const here = () => window.location.hash.replace(/^#\//, '') || 'home'

/** A closed notebook spine with a menu button. Opening it shows the cover, with the label and the sections. */
function Menu({ page, course }: { page: Page; course: Course }) {
  const s = useStore()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open])
  return <>
    {open && <div className="scrim" onClick={() => setOpen(false)} />}
    <nav aria-label="Main" className={open ? 'open' : ''}>
      <button ref={button} className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} /></button>
      {open && <>
        <div className="label">
          <b>Your English Is Good</b>
          <dl><dt>Subject</dt><dd>{course.name}</dd><dt>{course.inOrder ? 'Class' : 'Done'}</dt><dd>{courseStage(courseState(s), course)}</dd><dt>Level</dt><dd>{levelOf(s.points).level}</dd></dl>
        </div>
        {NAV.map(([p, name]) => <a key={p} className={p} href={`#/${p}`} aria-current={page === p ? 'page' : undefined} onClick={() => setOpen(false)}><Icon name={p} /><span>{name}</span></a>)}
      </>}
    </nav>
  </>
}

export function App() {
  const s = useStore()
  const [path, setPath] = useState(here)
  const [active, setActive] = useState<{ make: () => Session; session: Session; key: number }>()

  useEffect(() => {
    const f = () => { setPath(here()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = `${s.settings.textSize * 100}%`
    if (s.settings.theme === 'system') delete root.dataset.theme
    else root.dataset.theme = s.settings.theme
    root.dataset.book = s.course ?? 'pro'
  }, [s.settings, s.course])

  const go = useCallback((p: string) => { window.location.hash = `/${p}` }, [])
  const start = useCallback((make: () => Session) => {
    void navigator.storage?.persist?.()
    setActive({ make, session: make(), key: Date.now() })
    go('session')
  }, [go])

  if (!s.course) return <Welcome onReady={() => go('learn')} onTest={() => go('placement')} />
  const course = COURSES[s.course]
  if (path === 'placement') return <Placement onDone={() => go('learn')} />
  if (path === 'session' && active) return <Player key={active.key} session={active.session} course={s.course} onClose={() => window.history.back()} onAgain={() => setActive({ ...active, session: active.make(), key: Date.now() })} />
  const page: Page = path in PAGES ? (path as Page) : 'home'
  const View = PAGES[page]
  return (
    <div className="shell">
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <Menu page={page} course={course} />
      <main id="main" tabIndex={-1}><View course={course} start={start} go={go} /></main>
    </div>
  )
}
