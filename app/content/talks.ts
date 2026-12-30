import type { CourseCode } from '../core/types'
import text from './talks.txt?raw'

export interface Topic { id: string; group: string; q: string; prep: number; seconds: number; points: string[]; phrases: string[]; follow: string[] }
export const GROUPS: Record<string, string> = { everyday: 'Everyday life', exam: 'Exams and opinions', work: 'Work and interviews' }
/** The group that suits each course is shown first. */
export const GROUP_OF: Record<CourseCode, string> = { pro: 'everyday', us: 'everyday', uk: 'everyday', ielts: 'exam', toefl: 'exam', work: 'work' }
export const MARKS = ['I kept going without long stops', 'I used a range of words', 'My sentences were mostly correct', 'I spoke clearly']
/** `id | question | seconds to prepare | seconds to talk | points ; | phrases ; | follow-up questions ;` */
export const TOPICS: Topic[] = text.split(/^== /m).slice(1).flatMap((block) => {
  const [group, ...lines] = block.split(/\r?\n/)
  return lines.filter((l) => l.includes(' | ')).map((l) => {
    const [id, q, prep, seconds, points, phrases, follow] = l.split(' | ')
    const list = (x: string) => x.split(' ; ').map((p) => p.trim())
    return { id, group: group.trim(), q, prep: Number(prep), seconds: Number(seconds), points: list(points), phrases: list(phrases), follow: list(follow) }
  })
})
