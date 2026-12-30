import { useSyncExternalStore } from 'react'
import { FEATURES, SELLING, type Feature, type FeatureId, type Rule } from '../plans'
import { isPlus, useLicence } from './licence'
import { dayKey, get, set, useStore, type State } from './store'

/** `npm run try:plans` shows the paid plan before it is switched on for everyone. */
export const selling = SELLING || import.meta.env?.MODE === 'selling'

type Used = State['used']
const usedToday = (used: Used, id: string, day: string) => (used.day === day ? used.n[id] ?? 0 : 0)
/** How many times are left today: Infinity when there is no limit, 0 when it is closed. */
export function leftFor(rule: Rule, id: string, plus: boolean, used: Used, day: string): number {
  if (plus || rule === true) return Infinity
  return rule === false ? 0 : Math.max(0, rule - usedToday(used, id, day))
}
const rule = (id: FeatureId): Rule => (FEATURES as Record<string, Feature>)[id].free
export const left = (id: FeatureId) => (selling ? leftFor(rule(id), id, isPlus(), get().used, dayKey()) : Infinity)

export interface Ask { id: FeatureId; limit?: number }
let asking: Ask | undefined
const subs = new Set<() => void>()
const show = (a?: Ask) => { asking = a; subs.forEach((f) => f()) }
export const closeAsk = () => show()
export const useAsk = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => asking)

/**
 * The one door to everything that can cost money. Runs `then` when every feature named is open, and counts the use.
 * Otherwise it explains what the paid plan has, and nothing happens.
 */
export function enter(ids: FeatureId[], then: () => void) {
  const shut = ids.find((id) => left(id) < 1)
  if (shut) { const r = rule(shut); show({ id: shut, ...(typeof r === 'number' && { limit: r }) }); return }
  const counted = selling && !isPlus() ? ids.filter((id) => typeof rule(id) === 'number') : []
  if (counted.length) set((s) => {
    const day = dayKey(), n = s.used.day === day ? { ...s.used.n } : {}
    for (const id of counted) n[id] = (n[id] ?? 0) + 1
    return { ...s, used: { day, n } }
  })
  then()
}
/** For screens: draws again when the plan or today's count changes. The first closed feature, or the smallest number left. */
export function useAccess(...ids: FeatureId[]): { open: boolean; left: number; limited: boolean } {
  useStore(); useLicence()
  const all = ids.map(left), n = Math.min(Infinity, ...all)
  return { open: n > 0, left: n, limited: n !== Infinity }
}

/** The comparison of the two plans. The free features of a group become one line, after the ones that are not free. */
export function comparison(features: Record<string, Feature> = FEATURES): { name: string; free: Rule }[] {
  const all = Object.values(features), out: { name: string; free: Rule }[] = [], done = new Set<string>()
  for (const f of all) {
    if (!f.group) { out.push({ name: f.name, free: f.free }); continue }
    const [whole, rest] = f.group
    if (done.has(whole)) continue
    done.add(whole)
    const members = all.filter((x) => x.group?.[0] === whole), paid = members.filter((x) => x.free !== true)
    out.push(...paid.map((x) => ({ name: x.name, free: x.free })))
    if (paid.length < members.length) out.push({ name: paid.length ? rest : whole, free: true })
  }
  return out
}
