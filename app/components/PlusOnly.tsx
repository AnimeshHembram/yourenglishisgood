import type { ReactNode } from 'react'
import { enter, useAccess } from '../core/access'
import { FEATURES, type FeatureId } from '../plans'
import { Icon } from './Icon'
import { PlusMark } from './Plus'

/** Shows a paid part of the app, or what it would do for someone who does not have it. */
export function PlusOnly({ need, about, children }: { need: FeatureId; about: string; children: ReactNode }) {
  if (useAccess(need).open) return children
  return <section className="plus-only"><Icon name="plus" /><h2>{FEATURES[need].name}</h2><p>{about}</p><PlusMark needs={[need]} /><button className="primary" onClick={() => enter([need], () => {})}>See how to get it</button></section>
}
export const BackTo = ({ to, name }: { to: string; name: string }) => <a className="back-to" href={`#/${to}`}>‹ {name}</a>
