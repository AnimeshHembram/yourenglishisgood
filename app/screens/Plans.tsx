import { useState } from 'react'
import type { PageProps } from '../app-types'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { comparison, selling } from '../core/access'
import { activate, dropKey, running, useLicence, type Checked } from '../core/licence'
import { PLUS, type Rule } from '../plans'

const long = (day: string) => new Date(`${day}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const Cell = ({ rule }: { rule: Rule }) => rule === true ? <><Icon name="check" /><span className="sr">Included</span></> : rule === false ? <span className="none"><span aria-hidden="true">–</span><span className="sr">Not included</span></span> : <>{rule} a day</>
const WHY = {
  wrong: 'That key does not work. Copy all of it from your email, from PLUS to the last letter, and try again.',
  stopped: 'That key has been stopped.',
  unable: 'This browser cannot check keys here. Open the website or the Windows app and try there.',
}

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
      {!selling && <section className="plan-on"><h2>{PLUS.name} is coming soon</h2><p>Until then, everything in the app is free for you. This is the plan so far, and it may change.</p></section>}
      <section><h2>What you get</h2>
        <table className="plan-table"><thead><tr><th scope="col"><span className="sr">Feature</span></th><th scope="col">Free</th><th scope="col">{PLUS.name}</th></tr></thead>
          <tbody>{comparison().map((f) => <tr key={f.name}><th scope="row">{f.name}</th><td><Cell rule={f.free} /></td><td><Cell rule /></td></tr>)}</tbody></table>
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
