import { useState } from 'react'
import { Icon } from '../components/Icon'
import { BackTo, PlusOnly } from '../components/PlusOnly'
import { fill, TOOLS, type Tool } from '../content/toolkit'
import { setKit, useStore } from '../core/store'
import { sfx } from '../core/effects'

export function Toolkit() {
  const [open, setOpen] = useState<Tool>()
  const pick = (t?: Tool) => { setOpen(t); window.scrollTo(0, 0) }
  return <section className="tool" aria-label="Career toolkit">{open ? <button className="link back-to" onClick={() => pick()}>‹ Career toolkit</button> : <BackTo to="learn" name="Lessons" />}<h2 className="tool-name">{open ? open.title : 'Career toolkit'}</h2>
    <PlusOnly need="plus.toolkit" about="Twelve texts you need at work, from a cover letter to a polite reminder. Fill in the gaps, copy the result and send it.">
      {open ? <Fill key={open.id} tool={open} /> : <>
        <p className="quiet">Choose a text, fill in the gaps and copy it. What you type stays on this device.</p>
        {[...new Set(TOOLS.map((t) => t.group))].map((g) => <section key={g} className="tool-group"><h2>{g}</h2><ul>{TOOLS.filter((t) => t.group === g).map((t) => <li key={t.id}><button onClick={() => { sfx.tap(); pick(t) }}><b>{t.title}</b><small>{t.use}</small></button></li>)}</ul></section>)}
      </>}
    </PlusOnly></section>
}
function Fill({ tool }: { tool: Tool }) {
  const v = useStore().kit[tool.id] ?? {}
  const [note, setNote] = useState('')
  const parts = fill(tool, v), empty = parts.some((p) => p.gap)
  const copy = async () => { try { await navigator.clipboard.writeText(parts.map((p) => p.text).join('')); setNote('Copied. Paste it where you need it.') } catch { setNote('Could not copy. Select the text and copy it yourself.') } }
  return <>
    <p>{tool.use}</p>
    <div className="kit">
      <div className="panel"><h2>Your details</h2>{tool.fields.map((x) => <label key={x.id}>{x.label}{x.long ? <textarea rows={2} value={v[x.id] ?? ''} placeholder={x.hint} onChange={(e) => { setKit(tool.id, x.id, e.target.value); setNote('') }} /> : <input type="text" value={v[x.id] ?? ''} placeholder={x.hint} onChange={(e) => { setKit(tool.id, x.id, e.target.value); setNote('') }} />}</label>)}</div>
      <div className="panel"><h2>Your text</h2><div className="kit-text english">{parts.map((p, i) => p.gap ? <mark key={i}>{p.text}</mark> : p.text)}</div>
        <button className="primary" onClick={() => void copy()}>Copy the text</button><p role="status">{note || (empty ? 'Marked words are still missing.' : '')}</p></div>
    </div>
    <div className="panel"><h2>Tips</h2><ul className="dots">{tool.tips.map((t) => <li key={t}>{t}</li>)}</ul></div>
    {tool.group === 'Interviews' && <a className="button" href="#/learn/speaking"><Icon name="say" /> Say it in the speaking studio</a>}
  </>
}
