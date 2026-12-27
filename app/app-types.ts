import type { Course } from './core/types'
import type { Session } from './player/Player'

export type Start = (make: () => Session) => void
export type Page = 'home' | 'learn' | 'games' | 'settings'
export type Go = (to: Page | 'session' | 'placement') => void
export interface PageProps { course: Course; start: Start; go: Go }
