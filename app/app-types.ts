import type { Course, Mock } from './core/types'
import type { FeatureId } from './plans'
import type { Session } from './player/Player'

/** `needs` names what the plan must include. The course itself is always added. */
export type Start = (needs: FeatureId[], make: () => Session) => void
export type Page = 'home' | 'learn' | 'games' | 'plus' | 'settings'
export type Go = (to: Page | 'session' | 'placement' | 'test') => void
/** `sub` is the part of the address after the page, such as notebook in #/learn/notebook. */
export interface PageProps { sub?: string; course: Course; start: Start; go: Go; openTest: (m: Mock) => void }
