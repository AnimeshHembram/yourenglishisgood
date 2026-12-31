import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Go, Page } from './app-types'
import { Bell } from './components/Bell'
import { Icon } from './components/Icon'
import { PlusSheet } from './components/Plus'
import { NameField } from './components/NameField'
import { UpdateReady } from './components/Updates'
import { COURSES } from './content'
import { wallOf } from './content/walls'
import { enter, selling } from './core/access'
import { testNeeds } from './core/needs'
import { courseStage, courseState, get, levelOf, useStore } from './core/store'
import type { Course, Mock } from './core/types'
import { PLUS, courseFeature, type FeatureId } from './plans'
import { Player, type Session } from './player/Player'
import { Diary } from './screens/Diary'
import { Dashboard } from './screens/Dashboard'
import { Games } from './screens/Games'
import { Learner } from './screens/Learner'
import { Plans } from './screens/Plans'
import { Settings } from './screens/Settings'
import { Test } from './screens/Test'
import { Placement, Welcome } from './screens/Welcome'

const PAGES = { home: Dashboard, learn: Learner, games: Games, plus: Plans, settings: Settings }
const NAV: [Page, string][] = [['home', 'Dashboard'], ['learn', 'Learner'], ['games', 'Games'], ['plus', PLUS.name], ['settings', 'Settings']]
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
      {NAV.map(([p, name]) => <a key={p} className={`to-${p}`} href={`#/${p}`} aria-current={page === p ? 'page' : undefined} onClick={() => setOpen(false)}><Icon name={p} /><span>{name}</span></a>)}
    </nav>
  </>
}

export function App() {
  const s = useStore()
  const [path, setPath] = useState(here)
  const [active, setActive] = useState<{ needs: FeatureId[]; make: () => Session; session: Session; key: number }>()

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
  const [top, sub] = path.split('/')
  const page: Page = Object.hasOwn(PAGES, top) ? (top as Page) : 'home'
  // The diary belongs to the dashboard but fills the page.
  const diary = page === 'home' && sub === 'diary'
  const home = page === 'home' && !diary
  const onCover = !!s.course && path !== 'placement' && !(path === 'session' && active) && !(path === 'test' && test)
  useEffect(() => {
    const dark = matchMedia('(prefers-color-scheme: dark)'), wide = matchMedia('(min-width: 900px)')
    const paint = () => document.querySelector('meta[name=theme-color]')?.setAttribute('content', home && wall && onCover && !wide.matches ? wall.bg : getComputedStyle(document.documentElement).getPropertyValue(onCover && !wide.matches ? (home ? '--sky' : '--cover') : '--ground').trim())
    paint()
    for (const m of [dark, wide]) m.addEventListener('change', paint)
    return () => { for (const m of [dark, wide]) m.removeEventListener('change', paint) }
  }, [onCover, home, wall, theme, s.course])

  const start = useCallback((needs: FeatureId[], make: () => Session) => enter([courseFeature(get().course!), ...needs], () => {
    void navigator.storage?.persist?.()
    setActive({ needs, make, session: make(), key: Date.now() })
    go('session')
  }), [])

  const openTest = useCallback((mock: Mock) => enter([courseFeature(mock.course), ...testNeeds(mock)], () => { setTest({ mock, key: Date.now() }); go('test') }), [])

  if (!s.course) return <Welcome onReady={() => go('learn')} onTest={() => go('placement')} />
  const course = COURSES[s.course]
  if (path === 'placement') return <Placement onDone={() => go('learn')} />
  if (path === 'session' && active) return <><Player key={active.key} session={active.session} course={s.course} onAgain={() => start(active.needs, active.make)} /><PlusSheet /></>
  if (path === 'test' && test) return <Test key={test.key} mock={test.mock} />
  const View = diary ? Diary : PAGES[page]
  return (
    <div className={!home ? 'shell' : `shell on-desk ${!wall ? 'meadow' : wall.light ? 'worded on-light' : 'worded'}${wall?.paper ? ' on-paper' : ''}`} style={wall && ({ '--paper': wall.bg } as CSSProperties)}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <Menu page={page} course={course} />
      <Bell course={course} />
      <main id="main" tabIndex={-1}><View sub={sub} course={course} start={start} go={go} openTest={openTest} /></main>
      <UpdateReady />
      {selling && <PlusSheet />}
    </div>
  )
}
