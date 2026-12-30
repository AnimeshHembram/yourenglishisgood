import { LEVELS } from '../content'
import { lessonDone, nextLesson, unitDone, type CourseState } from './store'
import type { Course, Lesson, Unit } from './types'

/* The basic roadmap: every stage of a course in order, and where the learner is. It is the same road for everyone. */
export interface Stage { id: string; title: string; goal: string; units: Unit[]; done: number; lessonsLeft: number; state: 'done' | 'here' | 'ahead' }

/** What someone can do at the end of each level of Scratch to Pro. */
export const GOALS: Record<string, string> = {
  A0: 'Read and write every letter and know its sound.',
  A1: 'Introduce yourself, ask simple questions and buy things.',
  A2: 'Handle everyday life and talk about the past and your plans.',
  B1: 'Travel, work and give your opinion without much help.',
  B2: 'Argue a point, follow the news and speak naturally.',
  C1: 'Choose exact words and sound right in any situation.',
}
export function roadmap(course: Course, l: CourseState): { stages: Stage[]; next?: { unit: Unit; lesson: Lesson }; lessonsLeft: number } {
  const next = nextLesson(l, course.units)
  // A lesson in a unit that was passed or skipped by a test does not have to be done.
  const left = (u: Unit) => (unitDone(l, u) ? 0 : u.lessons.filter((x) => !lessonDone(l, x)).length)
  const stages = [...new Set(course.units.map((u) => u.section))].map((id): Stage => {
    const units = course.units.filter((u) => u.section === id), done = units.filter((u) => unitDone(l, u)).length
    return {
      id, units, done, lessonsLeft: units.reduce((n, u) => n + left(u), 0),
      title: course.inOrder ? `${id}: ${LEVELS[id]}` : id, goal: course.inOrder ? GOALS[id] : '',
      state: done === units.length ? 'done' : next?.unit.section === id ? 'here' : 'ahead',
    }
  })
  return { stages, next, lessonsLeft: stages.reduce((n, s) => n + s.lessonsLeft, 0) }
}
