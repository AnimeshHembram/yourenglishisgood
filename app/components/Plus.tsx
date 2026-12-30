import { closeAsk, useAccess, useAsk } from '../core/access'
import { FEATURES, PLUS, type FeatureId } from '../plans'
import { Icon } from './Icon'
import { Sheet } from './Sheet'

export const PLANS_PAGE = '#/settings/plans'
/** A small mark on something that is in the paid plan, or how often it is still free today. Nothing when it is open. */
export function PlusMark({ needs, what }: { needs: FeatureId[]; what?: [string, string] }) {
  const a = useAccess(...needs)
  if (!a.limited) return null
  return <span className={a.open ? 'plus-mark some' : 'plus-mark'}>{a.open ? `${a.left} ${what ? `${what[a.left === 1 ? 0 : 1]} ` : ''}left today` : <><Icon name="lock" /> {PLUS.name}</>}</span>
}
/** Opens when someone presses something their plan does not include. */
export function PlusSheet() {
  const ask = useAsk()
  if (!ask) return null
  const f = FEATURES[ask.id]
  return (
    <Sheet title={ask.limit ? 'That is all for today' : `This is in ${PLUS.name}`} onClose={closeAsk}>
      <p>{ask.limit ? `${f.name}: ${ask.limit} a day ${ask.limit === 1 ? 'is' : 'are'} free, and you can go on tomorrow. ${PLUS.name} has no daily limit.` : `${f.name} ${/s$/.test(f.name) && !/ss$/.test(f.name) ? 'come' : 'comes'} with ${PLUS.name}.`} Your progress stays as it is.</p>
      <button className="primary" autoFocus onClick={() => { closeAsk(); window.location.hash = PLANS_PAGE.slice(1) }}>See {PLUS.name}</button>
      <button onClick={closeAsk}>Not now</button>
    </Sheet>
  )
}
