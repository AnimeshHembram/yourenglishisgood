import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { InstallCard } from '../components/Install'
import { Icon, type IconName } from '../components/Icon'
import { CourseArt, RecordArt } from '../components/Art'
import { CitySheet } from '../components/City'
import { Bar } from '../components/Paper'
import { Sheet } from '../components/Sheet'
import { Greeting, Words } from '../components/Wallpaper'
import { CourseSheet } from '../components/TopBar'
import type { Go, PageProps } from '../app-types'
import { COURSES } from '../content'
import { PROMPTS } from '../content/prompts'
import { GARDEN, MOVES } from '../content/garden'
import { wallOf } from '../content/walls'
import { sfx } from '../core/effects'
import { degrees, skyOf, useWeather, type SkyKind } from '../core/weather'
import { claim, countWords, courseState, dayBefore, dayKey, dayTotals, gameTotals, levelOf, minutes, quests, streak, unitDone, useStore } from '../core/store'
import { comprehensionRound, PARTS, partsToday, type PartId } from '../core/comprehension'
import type { Course } from '../core/types'
import { PlusMark } from '../components/Plus'
import { enter, useAccess } from '../core/access'
import { courseFeature } from '../plans'
import { canPlay } from '../core/voice'

const times = (n: number) => `${n} ${n === 1 ? 'round' : 'rounds'}`

/** The dashboard is a desktop: a wallpaper and widgets. */
export function Dashboard(p: PageProps) {
  const [picking, setPicking] = useState(false)
  const now = useClock()
  const wall = wallOf(useStore().settings.wall)
  return (
    <div className="desk">
      <h1 className="sr">Dashboard</h1>
      {wall && (wall.id === 'hello' ? <Greeting wall={wall} now={now} /> : <Words wall={wall} />)}
      <div className="side-a">
        <Cover course={p.course} pick={() => setPicking(true)} />
        <Calendar now={now} />
      </div>
      <div className="side-b">
        <NowPlaying key={p.course.code} {...p} />
        <DiaryCard now={now} />
        <Rings />
        <Week />
        <Yesterday go={p.go} />
        <MostPlayed go={p.go} />
        <InstallCard dismiss />
      </div>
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

function Cover({ course, pick }: { course: Course; pick: () => void }) {
  const l = courseState(useStore())
  const passed = course.units.filter((u) => unitDone(l, u)).length
  return (
    <button className="bare widget book-now" aria-haspopup="dialog" onClick={pick}>
      <CourseArt code={course.code} /><span className="caption"><b>{course.name}</b><small>{passed} of {course.units.length} units</small></span>
    </button>
  )
}

const Doodle = ({ n, moves }: { n: number; moves?: boolean }) => <svg className={moves ? `move-${MOVES[n % MOVES.length]}` : undefined} viewBox="0 0 40 40" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: GARDEN[n % GARDEN.length] }} />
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
        <Doodle n={doodle(today)} moves={done} />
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

const TRACK: Record<PartId, IconName> = { questions: 'check', words: 'listen', paragraph: 'write' }
/** Dictation, as a record with three tracks: normal questions, words, then a paragraph. It plays on from the chosen one. */
function NowPlaying({ course, start }: PageProps) {
  const s = useStore()
  const l = courseState(s)
  const done = partsToday(s.log, course.code)
  const have = PARTS.filter((p) => done.has(p.id)).length
  const [at, setAt] = useState(() => Math.max(0, PARTS.findIndex((p) => !done.has(p.id))))
  const part = PARTS[at]
  const step = (d: number) => { sfx.tap(); setAt(at + d) }
  return (
    <section className="widget playing" aria-label="Dictation, listening and writing comprehension">
      <RecordArt icon={TRACK[part.id]} />
      <div>
        <h2>Dictation</h2>
        <p className="feature">Listening and writing comprehension</p>
        <div className="keys">
          <button className="bare key" aria-label="Part before" disabled={!at} onClick={() => step(-1)}><Glyph d="M12 5v14L3 12zM21 5v14l-9-7z" /></button>
          <button className="bare key main-key" aria-label={`Start: ${part.name}`} onClick={() => start(['dictation'], () => comprehensionRound(course, l, s.log, part.id, canPlay()))}><Glyph d="M7 4.5v15L20 12z" /></button>
          <button className="bare key" aria-label="Next part" disabled={at === PARTS.length - 1} onClick={() => step(1)}><Glyph d="M12 5v14l9-7zM3 5v14l9-7z" /></button>
        </div>
        <p className="part-now" aria-live="polite">{at + 1}. {part.name}{done.has(part.id) && <Icon name="check" />}<PlusMark needs={[courseFeature(course.code), 'dictation']} /></p>
        <div className="track"><small>{have} done</small><small>{PARTS.length - have} left</small></div>
        <Bar value={have / PARTS.length} label="Parts done today" />
      </div>
    </section>
  )
}
const Glyph = ({ d }: { d: string }) => <svg className="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>

/** The way into the diary. It never shows what was written, because others may see the screen. */
function DiaryCard({ now }: { now: Date }) {
  const { diary } = useStore()
  const n = countWords(diary[dayKey(now)] ?? ''), pages = Object.keys(diary).length
  return (
    <a className="widget diary-card" href="#/home/diary">
      <span className="name-of">Diary</span>
      <b className="none">{n ? 'Page written' : 'Dear diary,'}</b>
      <span className="ask-me">{n ? `${n} ${n === 1 ? 'word' : 'words'} today` : PROMPTS[now.getDate() - 1]}</span>
      <span className="pen"><Icon name="write" />{n ? 'Write more' : 'Write'}</span>
      {pages > 0 && <small>{pages} {pages === 1 ? 'page' : 'pages'} so far</small>}
    </a>
  )
}
/* The games circle glows like a gaming keyboard: red, green and blue run into each other in small pieces. */
const TURN = 48
const glow = (hue: number) => `hsl(${hue} 88% 57%)`
type Hue = 'yellow' | 'green' | 'blue' | 'rgb'
/** Grey until a streak begins. Then the whole circle takes its colour, and the part that is done is bright. */
function Ring({ value, icon, hue, children }: { value: number; icon: IconName; hue?: Hue; children: ReactNode }) {
  const v = Math.max(0, Math.min(1, value))
  return <li><span className={hue ? `ring lit ${hue}` : 'ring'}><svg viewBox="0 0 60 60" aria-hidden="true">
    {hue === 'rgb' ? <>
      <defs><linearGradient id="rgb-icon">{[0, 50, 130, 185, 220].map((hue, i) => <stop key={hue} offset={0.1 + i * 0.2} stopColor={glow(hue)} />)}</linearGradient></defs>
      {Array.from({ length: TURN }, (_, i) => <circle key={i} cx="30" cy="30" r="26" pathLength={TURN} strokeDasharray={`1.1 ${TURN}`} transform={`rotate(${(i * 360) / TURN} 30 30)`} style={{ '--glow': glow((i * 360) / TURN) } as CSSProperties} className={i < v * TURN ? 'on' : undefined} />)}
    </> : <><circle cx="30" cy="30" r="26" />{v > 0 && <circle className="fill" cx="30" cy="30" r="26" pathLength="100" strokeDasharray={`${v * 100} 100`} />}</>}
  </svg><Icon name={icon} /></span>{children}</li>
}
const QUEST: Record<string, [IconName, string, Hue]> = { answers: ['check', 'Answers', 'green'], lesson: ['learn', 'Lesson', 'blue'], games: ['games', 'Games', 'rgb'] }
/** The level, and the three quests of the day. */
function Rings() {
  const s = useStore()
  const lv = levelOf(s.points), lit = streak(s.days) > 0
  return (
    <section className="widget rings" aria-label="Level and today's quests">
      <ul>
        <Ring value={lv.into / lv.need} icon="star" hue={lit ? 'yellow' : undefined}><b>{Math.floor((lv.into / lv.need) * 100)}%</b><small>Level {lv.level}</small></Ring>
        {quests(s).map((q) => (
          <Ring key={q.id} value={q.have / q.need} icon={q.claimed ? 'check' : QUEST[q.id][0]} hue={lit ? QUEST[q.id][2] : undefined}>
            {q.have >= q.need && !q.claimed ? <button className="bare collect" aria-label={`Collect ${q.reward} XP: ${q.title}`} onClick={() => { claim(q.id); sfx.reward() }}>+{q.reward} XP</button> : <b>{q.claimed ? 'Done' : `${q.have}/${q.need}`}</b>}
            <small title={q.title}>{QUEST[q.id][1]}<span className="sr">: {q.title}</span></small>
          </Ring>
        ))}
      </ul>
    </section>
  )
}

const CLOUD = 'M7 19a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6-1.3A4.7 4.7 0 0 1 17.3 19z'
const RAYS = 'M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M5 19l1.7-1.7M17.3 6.7 19 5'
const MOON = 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500z'
const FALLS: Partial<Record<SkyKind, ReactNode>> = {
  rain: <path d="M8 17.500l-1.3 4M12.5 17.500l-1.3 4M17 17.500l-1.3 4" />,
  snow: <path d="M7.5 18.500v0M12 18.500v0M16.5 18.500v0M9.7 21.700v0M14.3 21.700v0" strokeWidth="2.6" />,
  storm: <path d="M13 15.500l-3 4h3.500l-2.5 4" />,
  fog: <path d="M5 18.500h14M7.5 22h9" />,
}
/** One picture of the weather, in white on the blue card. */
function Sky({ kind }: { kind: SkyKind }) {
  const behind = kind === 'part' || kind === 'moon-part'
  return <svg className="sky" viewBox="0 0 24 24" aria-hidden="true">
    {(kind === 'sun' || kind === 'part') && <g transform={behind ? 'translate(7 -1) scale(.68)' : ''}><circle cx="12" cy="12" r="5" fill="#fff" /><path d={RAYS} stroke="#fff" strokeWidth="2" strokeLinecap="round" /></g>}
    {(kind === 'moon' || kind === 'moon-part') && <path d={MOON} fill="#fff" transform={behind ? 'translate(9 -1) scale(.62)' : ''} />}
    {behind ? <path d={CLOUD} fill="#c3d4fb" /> : kind === 'cloud' ? <path d={CLOUD} fill="#c3d4fb" /> : FALLS[kind] && <><path d={CLOUD} fill="#c3d4fb" transform="translate(0 -4)" /><g stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">{FALLS[kind]}</g></>}
  </svg>
}
/** The streak and each day's answers, with the real weather of the person's city. */
function Week() {
  const { days } = useStore()
  const paid = !useAccess('weather').open
  const { city, now, days: weather } = useWeather(!paid)
  const [asking, setAsking] = useState(false)
  const run = streak(days), today = days[dayKey()] ?? 0
  return <>
    <section className="widget week-sky" aria-label="This week">
      <div className="head"><div><h2>Streak</h2><p className="big">{run}<small>{run === 1 ? 'day' : 'days'}</small></p></div><div className="now-there">
        <button className="bare" aria-haspopup="dialog" aria-label={city ? `${city.name}${now ? `, ${now.name}, ${degrees(now.temp, city.f)}` : ''}. Change city` : undefined} title={now?.name} onClick={() => enter(['weather'], () => setAsking(true))}>{city ? <>{now && <><Sky kind={now.kind} /><b>{degrees(now.temp, city.f)}</b></>}<span>{city.name}</span></> : <span className="add">Add your city</span>}</button>
        <b>{today ? 'Kept today' : run ? 'Practise to keep it' : 'Practise to begin'}</b><span>{today} {today === 1 ? 'answer' : 'answers'} today</span></div></div>
      <ol>{Array.from({ length: 7 }, (_, i) => {
        const d = dayBefore(new Date(), 6 - i), n = days[dayKey(d)] ?? 0, code = weather[dayKey(d)], sky = code === undefined ? undefined : skyOf(code)
        return <li key={i} title={sky?.name}><small>{d.toLocaleDateString('en', { weekday: 'short' })}</small>{sky ? <Sky kind={sky.kind} /> : <i className={n ? 'sky no-sky full' : 'sky no-sky'} />}<b>{n}</b><span className="sr"> answers{sky && `, ${sky.name}`}</span></li>
      })}</ol>
    </section>
    {asking && <CitySheet onClose={() => setAsking(false)} />}
  </>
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
