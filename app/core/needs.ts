import { MOCKS } from '../content/mocks'
import { INTRO, type FeatureId } from '../plans'
import type { Course, CourseCode, Mock, Unit } from './types'

/* What each lesson and test asks of the plan. The courses named here have an introduction that is free and a rest that is not. */
const PART_FREE: CourseCode[] = ['ielts', 'toefl', 'work']
export const isIntro = (course: Course, unit: Unit) => !PART_FREE.includes(course.code) || course.units.indexOf(unit) < INTRO
export const unitNeeds = (course: Course, unit: Unit): FeatureId[] => (isIntro(course, unit) ? [] : [`more.${course.code}` as FeatureId])
export const lessonNeeds = (course: Course, unit: Unit): FeatureId[] => [...(course.inOrder ? [`level.${unit.section}` as FeatureId] : []), 'lessons', ...unitNeeds(course, unit)]
/** The first test of each course is free. */
export const testNeeds = (mock: Mock): FeatureId[] => (MOCKS.find((m) => m.course === mock.course) === mock ? ['tests'] : ['tests', 'tests.more'])
