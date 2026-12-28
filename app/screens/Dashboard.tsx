import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import book from '../assets/book.webp'
import dice from '../assets/dice.webp'
import eraser from '../assets/eraser.webp'
import gear from '../assets/gear.webp'
import picture from '../assets/picture.webp'
import pad from '../assets/pad.webp'
import { InstallCard } from '../components/Install'
import { Icon, type IconName } from '../components/Icon'
import { Bar } from '../components/Paper'
import { Sheet } from '../components/Sheet'
import { WallSheet, Words } from '../components/Wallpaper'
import { CourseSheet } from '../components/TopBar'
import type { Go, PageProps } from '../app-types'
import { COURSES } from '../content'
import { GARDEN } from '../content/garden'
import { wallOf } from '../content/walls'
import { sfx } from '../core/effects'
import { games } from '../core/games'
import { claim, courseState, dayBefore, dayKey, dayTotals, gameTotals, lessonDone, levelOf, minutes, nextLesson, quests, streak, unitDone, unitOpen, useStore } from '../core/store'
import type { Course } from '../core/types'
import { canPlay } from '../core/voice'
import { lessonSession } from '../player/session'

const times = (n: number) => `${n} ${n === 1 ? 'round' : 'rounds'}`

/** The dashboard is a desktop: a wallpaper, a menu bar, widgets and a few icons. */
export function Dashboard(p: PageProps) {
  const [picking, setPicking] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const now = useClock()
  const wall = wallOf(useStore().settings.wall)
  return (
    <div className="desk">
      <MenuBar course={p.course} now={now} pick={() => setPicking(true)} />
      {wall && <Words wall={wall} />}
      <div className="left">
        <Cover course={p.course} pick={() => setPicking(true)} />
        <Calendar now={now} />
      </div>
      <div className="right">
        <NowPlaying key={p.course.code} {...p} />
        <Rings />
        <Week />
        <Yesterday go={p.go} />
        <MostPlayed go={p.go} />
        <InstallCard dismiss />
      </div>
      <DeskIcons {...p} choose={() => setChoosing(true)} />
      {choosing && <WallSheet onClose={() => setChoosing(false)} />}
      {picking && <CourseSheet onClose={() => setPicking(false)} />}
    </div>
  )
}

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow((was) => { const d = new Date(); return d.getMinutes() === was.getMinutes() && d.getHours() === was.getHours() ? was : d }), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

function MenuBar({ course, now, pick }: { course: Course; now: Date; pick: () => void }) {
  const s = useStore()
  return (
    <header className="menubar">
      <h1 className="sr">Dashboard</h1>
      <button className="bare which" aria-haspopup="dialog" onClick={pick}><b>{course.name}</b><Icon name="down" /></button>
      <div className="links"><a href="#/learn">Learner</a><a href="#/games">Games</a><a href="#/settings">Settings</a></div>
      <ul>
        <li className={s.days[dayKey()] ? 'flame' : ''}><Icon name="flame" solid />{streak(s.days)}<span className="sr"> day streak</span></li>
        <li><Icon name="bolt" solid />{s.points}<span className="wide">XP</span></li>
        <li><Icon name="star" solid /><span className="wide">Level</span>{levelOf(s.points).level}</li>
      </ul>
      <time className="wide">{now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}&ensp;{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
    </header>
  )
}

/* The course's cover: a heap of letters in the colours of the wallpaper. */
const INKS = ['#fff', '#ffc531', '#ff8fa3', '#9be15d', '#8fd3ff', '#1a2338']
const HEAP = Array.from({ length: 64 }, (_, i) => {
  const r = (k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) }
  return { x: (i % 8) * 14 + r(1) * 9 - 3, y: Math.floor(i / 8) * 14 + r(2) * 9 + 6, size: 11 + r(3) * 15, turn: r(4) * 90 - 45, ink: INKS[Math.floor(r(5) * 6)], c: 'AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz?!&'[Math.floor(r(6) * 55)] }
})
function Heap() {
  return <svg className="heap" viewBox="0 0 108 108" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="108" height="108" fill="var(--cover)" />{HEAP.map((h, i) => <text key={i} x={h.x} y={h.y} fontSize={h.size} fill={h.ink} transform={`rotate(${h.turn} ${h.x} ${h.y})`}>{h.c}</text>)}</svg>
}
function Cover({ course, pick }: { course: Course; pick: () => void }) {
  const l = courseState(useStore())
  const passed = course.units.filter((u) => unitDone(l, u)).length
  return (
    <button className="bare widget cover" aria-haspopup="dialog" onClick={pick}>
      <Heap /><span className="caption"><b>{course.name}</b><small>{passed} of {course.units.length} units</small></span>
    </button>
  )
}

const Doodle = ({ n }: { n: number }) => <svg viewBox="0 0 40 40" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: GARDEN[n % GARDEN.length] }} />
/** A garden for the month: every day of practice grows its own drawing. */
function Calendar({ now }: { now: Date }) {
  const { days } = useStore()
  const y = now.getFullYear(), m = now.getMonth(), today = now.getDate()
  const month = Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => !!days[dayKey(new Date(y, m, i + 1))])
  const grown = month.filter(Boolean).length, done = month[today - 1]
  // Each month starts at another drawing, so the garden does not look the same twice.
  const doodle = (day: number) => day - 1 + m * 5
  return (
    <section className="widget calendar" aria-label="Days you practised this month">
      <div className={done ? 'today grown' : 'today'}>
        <h2>{now.toLocaleDateString('en', { month: 'long' })}</h2>
        <p>{grown} {grown === 1 ? 'day' : 'days'}</p>
        <Doodle n={doodle(today)} />
        <p>{done ? 'Day complete' : 'Practise to grow'}</p>
      </div>
      <ol style={{ '--skip': ((new Date(y, m, 1).getDay() + 6) % 7) + 1 } as CSSProperties}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <li key={`h${i}`} aria-hidden="true">{d}</li>)}
        {month.map((on, i) => (
          <li key={i} className={`${i ? '' : 'first'} ${i + 1 === today ? 'now' : i + 1 < today ? 'gone' : ''}`} title={new Date(y, m, i + 1).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}>
            {on ? <Doodle n={doodle(i + 1)} /> : <i />}<span className="sr">{i + 1}{on && ' practised'}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** The next lesson, as a track that is ready to play. */
function NowPlaying({ course, start, go }: PageProps) {
  const l = courseState(useStore())
  const next = nextLesson(l, course.units)
  const list = course.units.filter((_, i) => unitOpen(l, course, i)).flatMap((unit) => unit.lessons.map((lesson) => ({ unit, lesson })))
  const [at, setAt] = useState(() => next ? list.findIndex((x) => x.lesson === next.lesson) : list.length - 1)
  const { unit, lesson } = list[Math.max(0, Math.min(at, list.length - 1))]
  const done = unitDone(l, unit) ? unit.lessons.length : unit.lessons.filter((x) => lessonDone(l, x)).length
  const step = (d: number) => { sfx.tap(); setAt(at + d) }
  return (
    <section className="widget playing" aria-label="Your lesson">
      <Heap />
      <div>
        <h2 aria-live="polite">{next ? lesson.title : 'You finished every lesson!'}</h2>
        <p>{next ? unit.title : course.name}</p>
        <div className="keys">
          <button className="bare key" aria-label="Lesson before" disabled={at <= 0} onClick={() => step(-1)}><Glyph d="M12 5v14L3 12zM21 5v14l-9-7z" /></button>
          <button className="bare key main-key" aria-label={`Start ${lesson.title}`} onClick={() => start(lessonSession(course, unit, lesson))}><Glyph d="M7 4.5v15L20 12z" /></button>
          {next || at < list.length - 1 ? <button className="bare key" aria-label="Lesson after" disabled={at >= list.length - 1} onClick={() => step(1)}><Glyph d="M12 5v14l9-7zM3 5v14l9-7z" /></button>
            : <button className="bare key" aria-label="Go to games" onClick={() => go('games')}><Icon name="games" /></button>}
        </div>
        <div className="track"><small>{done} done</small><small>{unit.lessons.length - done} left</small></div>
        <Bar value={done / unit.lessons.length} label="Lessons done in this unit" />
      </div>
    </section>
  )
}
const Glyph = ({ d }: { d: string }) => <svg className="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>

function Ring({ value, icon, children }: { value: number; icon: IconName; children: ReactNode }) {
  const v = Math.max(0, Math.min(1, value))
  return <li><span className="ring"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" />{v > 0 && <circle className="fill" cx="30" cy="30" r="26" pathLength="100" strokeDasharray={`${v * 100} 100`} />}</svg><Icon name={icon} /></span>{children}</li>
}
const QUEST: Record<string, [IconName, string]> = { answers: ['check', 'Answers'], lesson: ['learn', 'Lesson'], games: ['games', 'Games'] }
/** The level, and the three quests of the day. */
function Rings() {
  const s = useStore()
  const lv = levelOf(s.points)
  return (
    <section className="widget rings" aria-label="Level and today's quests">
      <ul>
        <Ring value={lv.into / lv.need} icon="star"><b>{Math.floor((lv.into / lv.need) * 100)}%</b><small>Level {lv.level}</small></Ring>
        {quests(s).map((q) => (
          <Ring key={q.id} value={q.have / q.need} icon={q.claimed ? 'check' : QUEST[q.id][0]}>
            {q.have >= q.need && !q.claimed ? <button className="bare collect" aria-label={`Collect ${q.reward} XP: ${q.title}`} onClick={() => { claim(q.id); sfx.reward() }}>+{q.reward} XP</button> : <b>{q.claimed ? 'Done' : `${q.have}/${q.need}`}</b>}
            <small title={q.title}>{QUEST[q.id][1]}<span className="sr">: {q.title}</span></small>
          </Ring>
        ))}
      </ul>
    </section>
  )
}

const CLOUD = 'M7 19a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6-1.3A4.7 4.7 0 0 1 17.3 19z'
/** Sunny when you practised, cloudy when you did not. */
function Sky({ sun, cloud }: { sun: boolean; cloud: boolean }) {
  return <svg className="sky" viewBox="0 0 24 24" aria-hidden="true">
    {sun && <g transform={cloud ? 'translate(7 -1) scale(.68)' : ''}><circle cx="12" cy="12" r="5" fill="#ffd23f" /><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.5 12H22M5 5l1.7 1.700M17.3 17.3 19 19M5 19l1.7-1.700M17.3 6.7 19 5" stroke="#ffd23f" strokeWidth="2" strokeLinecap="round" /></g>}
    {cloud && <path d={CLOUD} fill="#fff" />}
  </svg>
}
function Week() {
  const { days } = useStore()
  const run = streak(days), today = days[dayKey()] ?? 0
  return (
    <section className="widget week-sky" aria-label="This week">
      <div className="head"><div><h2>Streak</h2><p className="big">{run}<small>{run === 1 ? 'day' : 'days'}</small></p></div><p><Sky sun cloud={!today} /><b>{today ? 'Kept today' : run ? 'Practise to keep it' : 'Practise to begin'}</b><span>{today} {today === 1 ? 'answer' : 'answers'} today</span></p></div>
      <ol>{Array.from({ length: 7 }, (_, i) => {
        const d = dayBefore(new Date(), 6 - i), n = days[dayKey(d)] ?? 0
        return <li key={i}><small>{d.toLocaleDateString('en', { weekday: 'short' })}</small><Sky sun={n > 0 || i === 6} cloud={!n} /><b>{n}</b><span className="sr"> answers</span></li>
      })}</ol>
    </section>
  )
}

function Yesterday({ go }: { go: Go }) {
  const s = useStore()
  const [open, setOpen] = useState(false)
  const list = dayTotals(s.log, dayKey(dayBefore()))
  const sum = list.reduce((a, e) => ({ sec: a.sec + e.seconds, right: a.right + e.right, total: a.total + e.total }), { sec: 0, right: 0, total: 0 })
  return <>
    <button className="bare widget small" aria-haspopup={list.length ? 'dialog' : undefined} onClick={() => (list.length ? setOpen(true) : go('games'))}>
      <span className="name-of">Yesterday</span>
      {list.length ? <><b className="big">{minutes(sum.sec)}</b>{list.slice(0, 2).map((e) => <span key={e.key} className="line">{e.title}</span>)}{list.length > 2 && <small>{list.length - 2} more</small>}</>
        : <><b className="none">{s.log.length ? 'A day off' : 'Nothing yet'}</b><small>{s.log.length ? 'Two minutes today gets you going again.' : 'What you do today shows here tomorrow.'}</small></>}
    </button>
    {open && <Sheet title="Yesterday" onClose={() => setOpen(false)}>
      <p>You practised for {minutes(sum.sec)}{sum.total > 0 && ` and got ${sum.right} of ${sum.total} right`}.</p>
      <ul className="rows">{list.map((e) => (
        <li key={e.key}><span><b>{e.title}</b><small>{e.kind === 'lesson' ? 'Lesson' : times(e.rounds)} in {COURSES[e.course].name}</small></span><span>{e.total > 0 && <b>{e.right}/{e.total}</b>}<small>{minutes(e.seconds)}</small></span></li>
      ))}</ul>
      <button className="primary" onClick={() => setOpen(false)}>OK</button>
    </Sheet>}
  </>
}
function MostPlayed({ go }: { go: Go }) {
  const s = useStore()
  const [open, setOpen] = useState(false)
  const list = gameTotals(s.log, s.past)
  const top = list[0]
  return <>
    <button className="bare widget small played-most" aria-haspopup={top ? 'dialog' : undefined} onClick={() => (top ? setOpen(true) : go('games'))}>
      <span className="name-of">Most played</span>
      {top ? <><b className="none">{top.title}</b><span className="line">{times(top.rounds)}</span><span className="line">{minutes(top.seconds)}</span></> : <><b className="none">No games yet</b><small>Your favourite game will show here.</small></>}
    </button>
    {open && <Sheet title="Most played games" onClose={() => setOpen(false)}>
      <p>{top.title}: {times(top.rounds)}, {minutes(top.seconds)} in total{top.total > 0 && `, ${Math.round((top.right / top.total) * 100)}% right`}.</p>
      <ul className="ranks">{list.slice(0, 5).map((g) => <li key={g.key}><span>{g.title}</span><Bar value={g.rounds / top.rounds} label={`${g.title}, ${times(g.rounds)}`} /><small>{times(g.rounds)}</small></li>)}</ul>
      <button className="primary" onClick={() => setOpen(false)}>OK</button>
    </Sheet>}
  </>
}

/** Learner, Games and Settings are tabs on a phone, so only the rest stay on the wallpaper there. */
function DeskIcons({ course, start, go, choose }: PageProps & { choose: () => void }) {
  const l = courseState(useStore())
  const play = (id: string) => {
    const g = games(course, l, canPlay()).flatMap(([, x]) => x).find((x) => x.id === id)
    if (g && !g.blocked) start(() => ({ title: g.title, game: g.id, clock: g.clock, steps: g.steps() }))
  }
  const wrong = l.mistakes.length
  return (
    <ul className="icons">
      <li className="tab"><DeskIcon src={book} name="Learner" onClick={() => go('learn')} /></li>
      <li className="tab"><DeskIcon src={pad} name="Games" onClick={() => go('games')} /></li>
      <li><DeskIcon src={dice} name="Quick mix" onClick={() => play('mix')} /></li>
      {wrong > 0 && <li><DeskIcon src={eraser} name="Mistakes" count={wrong} onClick={() => play('mistakes')} /></li>}
      <li><DeskIcon src={picture} name="Wallpaper" onClick={choose} /></li>
      <li className="tab"><DeskIcon src={gear} name="Settings" onClick={() => go('settings')} /></li>
    </ul>
  )
}
function DeskIcon({ src, name, count, onClick }: { src: string; name: string; count?: number; onClick: () => void }) {
  return <button className="bare desk-icon" onClick={onClick}><span><img src={src} alt="" width="72" height="72" draggable={false} />{count && <i>{count}</i>}</span>{name}</button>
}
