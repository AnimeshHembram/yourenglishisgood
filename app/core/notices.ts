import type { IconName } from '../components/Icon'
import { dueItems } from './games'
import { doneTasks } from './plan'
import { courseState, dayKey, quests, streak, type State } from './store'
import type { Course } from './types'

/* What the bell lists. Every notice comes from the learner's own progress and leaves by itself once it is dealt with. */
export interface Notice { /** The same notice on another day has another id, so it counts as new again. */ id: string; icon: IconName; title: string; text: string; /** The page that deals with it. */ to?: string; /** The finished goal whose XP it collects. */ quest?: string }

const MILESTONES = [3, 7, 14, 30, 50, 100, 200, 365]
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`

export function notices(s: State, course: Course, { plan = true, now = new Date() } = {}): Notice[] {
  const day = dayKey(now), l = courseState(s), list: Notice[] = []
  const add = (id: string, icon: IconName, title: string, text: string, to: string) => list.push({ id: `${id}:${day}`, icon, title, text, to })

  for (const q of quests(s, day)) if (q.have >= q.need && !q.claimed) list.push({ id: `reward-${q.id}:${day}`, icon: 'star', title: `Collect ${q.reward} XP`, text: `You finished a goal: ${q.title.toLowerCase()}.`, quest: q.id })

  const run = streak(s.days, now), today = !!s.days[day]
  if (run && !today) add('streak', 'flame', `Keep your ${run}-day streak`, 'Answer one question today and it goes on.', 'learn')
  else if (MILESTONES.includes(run)) add('milestone', 'flame', `${run} days in a row`, 'Well done. Come back tomorrow to keep it going.', 'learn/progress')

  const study = plan ? s.study[course.code] : undefined
  if (study?.days.includes(now.getDay())) {
    const tasks = study.today?.day === day ? study.today.tasks : undefined
    const left = tasks && doneTasks(tasks, s.log, course.code, day).filter((x) => !x).length
    if (left === undefined) add('plan', 'map', 'Your plan for today is ready', `About ${study.minutes} minutes, chosen from your results.`, 'learn/roadmap')
    else if (left) add('plan', 'map', `${many(left, 'task')} left in today's plan`, 'Open your plan to go on.', 'learn/roadmap')
  }
  if (study?.target) {
    const [y, m, d] = study.target.split('-').map(Number)
    const away = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000)
    if (away >= 0 && away <= 7) add('target', 'speed', away ? `${many(away, 'day')} until your date` : 'Today is your date', away ? 'See if you are on time.' : 'Good luck. You have prepared for this.', 'learn/roadmap')
  }

  const due = dueItems(course, l, now.getTime()).length
  if (due) add(`due-${course.code}`, 'revision', `${many(due, 'word or sentence', 'words and sentences')} to review`, `${course.name}. Review them now, before you forget them.`, 'learn')
  if (l.mistakes.length >= 5) add(`mistakes-${course.code}`, 'mistakes', `${l.mistakes.length} mistakes to fix`, 'The Mistakes game brings them back until you get them right.', 'games')
  return list
}
