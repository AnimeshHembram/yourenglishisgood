/* The Free and Plus table on the Plus page. These are words for people to read and nothing more: they lock nothing.
   What is really locked is decided in app/plans.ts. Read docs/PLANS.md before changing either one. */

export type Offer = 'Full' | 'Basic' | 'Introductory' | 'Limited' | 'Advanced' | 'Personalised' | 'Detailed'
export interface PlanRow {
  name: string
  free: Offer
  plus: Offer
  /** Set while the Plus side is not built, or not all of it. The text is shown, so nobody pays for something that is missing. Remove it only when the feature works. */
  planned?: string
}

export const PLAN_TABLE: PlanRow[] = [
  { name: 'Basic English lessons', free: 'Full', plus: 'Full' },
  { name: 'Grammar and vocabulary', free: 'Full', plus: 'Full' },
  { name: 'Educational games', free: 'Full', plus: 'Full' },
  { name: 'Daily practice', free: 'Full', plus: 'Full' },
  { name: 'Basic progress dashboard', free: 'Full', plus: 'Full' },
  { name: 'Personal learning roadmap', free: 'Basic', plus: 'Personalised', planned: 'Planned' },
  { name: 'Smart revision system', free: 'Basic', plus: 'Advanced', planned: 'Planned' },
  { name: 'Progress reports', free: 'Basic', plus: 'Detailed', planned: 'Planned' },
  { name: 'IELTS and TOEFL preparation', free: 'Introductory', plus: 'Full' },
  { name: 'Career English toolkit', free: 'Introductory', plus: 'Full' },
  { name: 'Advanced mock tests and analytics', free: 'Limited', plus: 'Full', planned: 'Analytics planned' },
  { name: 'Speaking and conversation practice', free: 'Basic', plus: 'Advanced', planned: 'Planned' },
]
