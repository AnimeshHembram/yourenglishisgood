import { lessonSteps } from '../core/exercises'
import type { Course, Lesson, Unit } from '../core/types'
import { canPlay } from '../core/voice'
import type { Session } from './Player'

export const lessonSession = (course: Course, unit: Unit, lesson: Lesson) => (): Session =>
  ({ title: lesson.kind === 'exam' ? unit.title : `${unit.title}: ${lesson.title}`, lesson, steps: lessonSteps(course, lesson, canPlay()) })
