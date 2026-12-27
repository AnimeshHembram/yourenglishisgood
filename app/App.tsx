import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Go, Page } from './app-types'
import { Icon } from './components/Icon'
import { NameField } from './components/NameField'
import { barOf } from './components/Wallpaper'
import { UpdateReady } from './components/Updates'
import { COURSES } from './content'
import { wallOf } from './content/walls'
import { courseStage, courseState, levelOf, useStore } from './core/store'
import type { Course, Mock } from './core/types'
import { Player, type Session } from './player/Player'
import { Dashboard } from './screens/Dashboard'
import { Games } from './screens/Games'
import { Learner } from './screens/Learner'
import { Settings } from './screens/Settings'
import { Test } from './screens/Test'
import { Placement, Welcome } from './screens/Welcome'

const PAGES = { home: Dashboard, learn: Learner, games: Games, settings: Settings }
const NAV: [Page, string][] = [['home', 'Dashboard'], ['learn', 'Learner'], ['games', 'Games'], ['settings', 'Settings']]
const here = () => window.location.hash.replace(/^#\//, '') || 'home'
const go: Go = (to) => { window.location.hash = `/${to}` }

/** On a phone: four tabs along the bottom. On a computer: a notebook spine whose menu button opens the cover. */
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
      <div className="label">
        <b>Your English Is Good</b>
        <dl><dt>Name</dt><dd><NameField /></dd><dt>Subject</dt><dd>{course.name}</dd><dt>{course.inOrder ? 'Class' : 'Done'}</dt><dd>{courseStage(courseState(s), course)}</dd><dt>Level</dt><dd>{levelOf(s.points).level}</dd></dl>
      </div>
      {NAV.map(([p, name]) => <a key={p} className={p} href={`#/${p}`} aria-current={page === p ? 'page' : undefined} onClick={() => setOpen(false)}><Icon name={p} /><span>{name}</span></a>)}
    </nav>
  </>
}

export function App() {
  const s = useStore()
  const [path, setPath] = useState(here)
  const [active, setActive] = useState<{ make: () => Session; session: Session; key: number }>()

  const [test, setTest] = useState<{ mock: Mock; key: number }>()

  useEffect(() => {
    const f = () => { setPath(here()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  const { theme, textSize } = s.settings
  const wall = wallOf(s.settings.wall)
  useEffect(() => {
    const root = document.documentElement
    root.style.fontSize = `${textSize * 100}%`
    if (theme === 'system') delete root.dataset.theme
    else root.dataset.theme = theme
    root.dataset.book = s.course ?? 'pro'
  }, [theme, textSize, s.course])

  // The tabs have a coloured bar behind the phone's clock; lessons, tests and the welcome page do not.
  const home = !(path in PAGES) || path === 'home'
  const onCover = !!s.course && path !== 'placement' && !(path === 'session' && active) && !(path === 'test' && test)
  useEffect(() => {
    const dark = matchMedia('(prefers-color-scheme: dark)'), wide = matchMedia('(min-width: 900px)')
    const paint = () => document.querySelector('meta[name=theme-color]')?.setAttribute('content', home && wall && onCover && !wide.matches ? barOf(wall) : getComputedStyle(document.documentElement).getPropertyValue(onCover && !wide.matches ? (home ? '--sky' : '--cover') : '--ground').trim())
    paint()
    for (const m of [dark, wide]) m.addEventListener('change', paint)
    return () => { for (const m of [dark, wide]) m.removeEventListener('change', paint) }
  }, [onCover, home, wall, theme, s.course])

  const start = useCallback((make: () => Session) => {
    void navigator.storage?.persist?.()
    setActive({ make, session: make(), key: Date.now() })
    go('session')
  }, [])

  const openTest = useCallback((mock: Mock) => { setTest({ mock, key: Date.now() }); go('test') }, [])

  if (!s.course) return <Welcome onReady={() => go('learn')} onTest={() => go('placement')} />
  const course = COURSES[s.course]
  if (path === 'placement') return <Placement onDone={() => go('learn')} />
  if (path === 'session' && active) return <Player key={active.key} session={active.session} course={s.course} onAgain={() => setActive({ ...active, session: active.make(), key: Date.now() })} />
  if (path === 'test' && test) return <Test key={test.key} mock={test.mock} />
  const page: Page = path in PAGES ? (path as Page) : 'home'
  const View = PAGES[page]
  return (
    <div className={page !== 'home' ? 'shell' : `shell on-desk ${!wall ? 'meadow' : wall.light ? 'worded on-light' : 'worded'}`} style={wall && ({ '--paper': wall.bg, '--menubar': barOf(wall) } as CSSProperties)}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <Menu page={page} course={course} />
      <main id="main" tabIndex={-1}><View course={course} start={start} go={go} openTest={openTest} /></main>
      <UpdateReady />
    </div>
  )
}
