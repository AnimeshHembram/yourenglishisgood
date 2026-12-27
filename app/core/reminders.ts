import { dayKey, streak, type State } from './store'

export interface Reminder { id: number; at: Date; title: string; body: string }
const LINES = [
  'Five minutes of English? Pip has your next lesson ready.',
  'One quick game keeps your English moving.',
  'Your next lesson is waiting.',
]
/**
 * One reminder a day for the next week. The list is made again each time the app closes, so a day
 * with practice gets none, and someone who stops for a week is left in peace.
 */
export function planReminders(s: State, now = new Date()): Reminder[] {
  if (!s.settings.reminder.on) return []
  const [h, m] = s.settings.reminder.time.split(':').map(Number)
  const run = streak(s.days, now)
  const out: Reminder[] = []
  for (let d = 0; d < 7; d++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, h, m)
    if (at <= now || (d === 0 && s.days[dayKey(now)])) continue
    // The streak is still alive today, or tomorrow if today is already done.
    const alive = run > 0 && (d === 0 || (d === 1 && !!s.days[dayKey(now)]))
    out.push({ id: d + 1, at, title: alive ? `Keep your ${run}-day streak` : 'Time for some English', body: alive ? 'Answer one question today and it carries on.' : LINES[d % LINES.length] })
  }
  return out
}
