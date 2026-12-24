export interface Card { due: number; ivl: number; ease: number; reps: number; lapses: number }
export const DAY = 86_400_000

/** A small SM-2 style schedule: 1 day, 3 days, then growing by the card's ease. */
export function review(card: Card | undefined, correct: boolean, now: number): Card {
  const c = card ?? { due: now, ivl: 0, ease: 2.3, reps: 0, lapses: 0 }
  if (!correct) return { due: now, ivl: 0, ease: Math.max(1.4, c.ease - 0.2), reps: 0, lapses: c.lapses + 1 }
  // Answering again before the card is due is practice, not proof of memory.
  if (c.ivl > 0 && now < c.due) return c
  const ivl = c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.min(180, Math.round(c.ivl * c.ease))
  return { due: now + ivl * DAY, ivl, ease: Math.min(2.8, c.ease + 0.05), reps: c.reps + 1, lapses: c.lapses }
}
