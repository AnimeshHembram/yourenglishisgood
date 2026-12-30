import { useState } from 'react'
import type { PageProps } from '../app-types'
import { PlusMark } from '../components/Plus'
import { Icon, type IconName } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { PLAN_TABLE, type Offer } from '../content/plan-table'
import { selling } from '../core/access'
import { activate, dropKey, running, useLicence, type Checked } from '../core/licence'
import { PLUS, type FeatureId } from '../plans'

const long = (day: string) => new Date(`${day}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const Cell = ({ offer, planned }: { offer: Offer; planned?: string }) => <><span className="offer">{offer === 'Full' && <Icon name="check" />}{offer}</span>{planned && <small className="planned">{planned}</small>}</>
const WHY = {
  wrong: 'That key does not work. Copy all of it from your email, from PLUS to the last letter, and try again.',
  stopped: 'That key has been stopped.',
  unable: 'This browser cannot check keys here. Open the website or the Windows app and try there.',
}

const TOOLS: [FeatureId, string, IconName, string, string][] = [
  ['plus.plan', 'learn/roadmap', 'map', 'Your plan', 'Tasks for today, chosen from your results'],
  ['plus.revision', 'learn/revision', 'revision', 'Smart revision', 'See what is fading and practise exactly that'],
  ['plus.report', 'learn/report', 'progress', 'Detailed report', 'Skills over time, and what your tests show'],
  ['plus.speaking', 'learn/speaking', 'say', 'Speaking studio', 'Timed topics, follow-ups and conversations'],
  ['plus.toolkit', 'learn/toolkit', 'write', 'Career toolkit', 'Twelve texts for jobs, interviews and work'],
]
export function Plans({ go }: PageProps) {
  const licence = useLicence()
  const on = running(licence)
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const tell = (r: Checked) => r.ok ? running(r.licence) ? '' : `That key ended on ${long(r.licence.until!)}.` : WHY[r.why]
  const send = async () => { setBusy(true); const r = await activate(key); setMsg(tell(r)); if (r.ok && running(r.licence)) { setKey(''); window.scrollTo(0, 0) }; setBusy(false) }
  return (
    <div className="page settings plans">
      <TopBar title={PLUS.name} />
      {licence && <section className={on ? 'plan-on' : ''}><h2>{on ? `${PLUS.name} is on` : `${PLUS.name} has ended`}</h2>
        <p>{licence.name && `For ${licence.name}. `}{!licence.until ? 'It never ends.' : on ? `It works until ${long(licence.until)}.` : `It ended on ${long(licence.until)}. Everything you made is still here.`}</p>
        {on && <button className="link" onClick={dropKey}>Take the key off this device</button>}
      </section>}
      {!selling && <section className="plan-on"><h2>{PLUS.name} is coming soon</h2><p>Until then, everything in the app is free for you, the Plus tools below included. This is the plan so far, and it may change.</p></section>}
      <section><h2>{PLUS.name} tools</h2><ul className="plus-tools">{TOOLS.map(([need, to, icon, name, about]) => <li key={to}><a className="tool-link" href={`#/${to}`}><Icon name={icon} /><span><b>{name}</b><small>{about}</small></span><PlusMark needs={[need]} /></a></li>)}</ul></section>
      <section className="plan-list"><h2>What you get</h2>
        {/* The roles keep it a table for screen readers where narrow phones lay it out differently. */}
        <table className="plan-table" role="table"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col"><span className="sr">Feature</span></th><th role="columnheader" scope="col">Free</th><th role="columnheader" scope="col">{PLUS.name}</th></tr></thead>
          <tbody role="rowgroup">{PLAN_TABLE.map((f) => <tr role="row" key={f.name}><th role="rowheader" scope="row">{f.name}</th><td role="cell" data-plan="Free"><Cell offer={f.free} /></td><td role="cell" data-plan={PLUS.name}><Cell offer={f.plus} planned={f.planned} /></td></tr>)}</tbody></table>
        {PLAN_TABLE.some((f) => f.planned) && <p className="quiet">Planned means we are still building it, so it does not work yet.</p>}
        {selling && !on && (PLUS.buy ? <><a className="button primary" href={PLUS.buy} target="_blank" rel="noreferrer">Get {PLUS.name}{PLUS.price && ` for ${PLUS.price}`}</a><p className="quiet">You pay on another page. Your key arrives by email.</p></> : <p className="quiet">{PLUS.name} is not on sale yet.</p>)}
      </section>
      {selling && !on && <section><h2>I have a key</h2>
        <form onSubmit={(e) => { e.preventDefault(); if (key.trim() && !busy) void send() }}>
          <textarea className="key-box" rows={3} value={key} aria-label="Your key" placeholder="PLUS..." autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} onChange={(e) => { setKey(e.target.value); setMsg('') }} />
          <button className="primary" disabled={!key.trim() || busy}>Turn on {PLUS.name}</button>
        </form>
        <p role="status">{msg}</p>
        {PLUS.help && <p className="quiet">Is something wrong? Write to {PLUS.help}.</p>}
      </section>}
      <button onClick={() => go('home')}>Back to dashboard</button>
    </div>
  )
}
