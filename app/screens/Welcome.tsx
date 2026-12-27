import { useMemo, useState } from 'react'
import { useBack } from '../core/back'
import { CODES, COURSES, LEVELS } from '../content'
import { ex, sample } from '../core/exercises'
import { setCourse, setPlaced, setSettings, useStore } from '../core/store'
import { Confetti } from '../components/Celebrate'
import { Bar, Ruled } from '../components/Paper'
import { Pip, Says } from '../components/Pip'
import { StepView } from '../player/StepView'

export function Welcome({ onReady, onTest }: { onReady: () => void; onTest: () => void }) {
  const [pro, setPro] = useState(false)
  const { hindi } = useStore().settings
  useBack(() => setPro(false), pro)
  if (pro) return (
    <main className="welcome">
      <Says mood="think"><h1>How much English do you know?</h1></Says>
      <div className="starts">
        <button autoFocus onClick={() => { setCourse('pro'); onReady() }}><b>I am new to it</b><span>Start with the letters.</span></button>
        <button onClick={() => { setCourse('pro'); onTest() }}><b>I know some</b><span>Answer a few questions to find your level. It takes about 4 minutes.</span></button>
      </div>
      <label className="set hindi-set"><span><b lang="hi">हिन्दी में अर्थ दिखाएँ</b><small>Show Hindi meanings for the first levels</small></span><input type="checkbox" role="switch" checked={hindi} onChange={(e) => setSettings({ hindi: e.target.checked })} /></label>
      <button className="link" onClick={() => setPro(false)}>Choose another course</button>
    </main>
  )
  return (
    <main className="welcome">
      <Says><h1>Hi, I'm Pip! What do you want English for?</h1><p>Pick a notebook. You can switch at any time.</p></Says>
      <div className="covers">
        {CODES.map((c) => (
          <button key={c} className="cover" data-book={c} onClick={() => { if (c === 'pro') setPro(true); else { setCourse(c); onReady() } }}>
            <span className="label"><Ruled size="line" as="div">{COURSES[c].name}</Ruled><small>{COURSES[c].about}</small></span>
          </button>
        ))}
      </div>
    </main>
  )
}

const EACH = 4
/** Four questions per level. Three right moves on; two wrong stops there. */
export function Placement({ onDone }: { onDone: () => void }) {
  const units = COURSES.pro.units
  const levels = Object.keys(LEVELS)
  const stages = useMemo(() => levels.map((lv) => {
    const items = units.filter((u) => u.section === lv).flatMap((u) => u.items)
    const words = sample(items.filter((i) => i.kind !== 'sentence'), 2).map((i, k) => (k ? ex.recall(i, items) : ex.read(i, items)))
    const sentences = sample(items.filter((i) => i.kind === 'sentence'), 2).map(ex.missing)
    return lv === 'A0' ? sample(items, EACH).map((i) => ex.recall(i, items)) : [words[0], sentences[0], words[1], sentences[1]]
  }), []) // eslint-disable-line
  const [stage, setStage] = useState(0)
  const [q, setQ] = useState(0)
  const [right, setRight] = useState(0)
  const [end, setEnd] = useState<number>()

  const finish = (known: number) => {
    setPlaced(units.filter((u) => levels.indexOf(u.section) < known).map((u) => u.id))
    setEnd(known)
  }
  const answer = (ok: boolean) => {
    const r = right + Number(ok), n = q + 1
    if (r === EACH - 1) { if (stage + 1 === stages.length) finish(stages.length); else { setStage(stage + 1); setQ(0); setRight(0) } }
    else if (n - r === 2) finish(stage)
    else { setQ(n); setRight(r) }
  }
  if (end !== undefined) {
    const lv = levels[end]
    return (
      <main className="welcome">
        {end > 0 && <Confetti />}<Pip mood={end > 0 ? 'cheer' : 'happy'} />
        <h1>{lv ? `Start at ${lv}: ${LEVELS[lv]}` : 'You passed every level here'}</h1>
        <p className="lead">{end === 0 ? 'Beginning with the letters will give you the firmest footing.' : 'The levels before this stay open if you want to go back. This is a short check, not an official result.'}</p>
        <button className="primary" autoFocus onClick={onDone}>Go to my course</button>
      </main>
    )
  }
  return (
    <main className="player placement">
      <header><Bar value={stage / stages.length} label="Placement test" /></header>
      <StepView key={`${stage}.${q}`} step={stages[stage][q]} answered={false} onAnswer={(r) => setTimeout(() => answer(r.ok), 600)} onDone={() => {}} />
      <button className="link center" onClick={() => answer(false)}>I don't know</button>
    </main>
  )
}
