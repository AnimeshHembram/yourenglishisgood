import type { Course, Mock } from './core/types'
import type { Session } from './player/Player'

export type Start = (make: () => Session) => void
export type Page = 'home' | 'learn' | 'games' | 'settings'
export type Go = (to: Page | 'session' | 'placement' | 'test') => void
export interface PageProps { course: Course; start: Start; go: Go; openTest: (m: Mock) => void }
