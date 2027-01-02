import type { Course } from './course-types.ts'
import { firstHalf } from './foundations-a.ts'
import { secondHalf } from './foundations-b.ts'
import { historyCourses } from './history-courses.ts'
import { regionCourses } from './region-courses.ts'
import { strategyCourses } from './strategy-courses.ts'
import { extendCourse } from './workshops/workshop.ts'
import { workshopCatalog } from './workshops/catalog.ts'

// The portable reader already decoded the cases with the atlas. Node tools use
// the same typed source directly. The preview drops the Community catalog.
declare const courseWorkshops: typeof workshopCatalog
function caseCatalog() {
  NODE_ONLY: if (!import.meta.community) return workshopCatalog
  return courseWorkshops
}

export const foundations: Course = {
  id: 'foundations',
  title: ['Geopolitics Foundations', 'Dasar Geopolitik'],
  summary: [
    'How geography, resources and power shape the choices countries make. Learn to read a map, test a claim and write a crisis briefing.',
    'Bagaimana geografi, sumber daya, dan kekuasaan membentuk pilihan negara? Belajar membaca peta, menguji klaim, dan menyusun ringkasan krisis.',
  ],
  lessons: /* @__PURE__ */ firstHalf.concat(secondHalf),
}
// Keep Community-only readings out of the separate operator preview.
function courseGroups(): { title: Course['title']; list: Course[] }[] {
  const cases = caseCatalog()
  const groups: { title: Course['title']; list: Course[] }[] = [
    { title: ['Fundamentals', 'Dasar-dasar'], list: [foundations, ...historyCourses.slice(0, 3)] },
    { title: ['History', 'Sejarah'], list: historyCourses.slice(3) },
    { title: ['Global powers', 'Kekuatan dunia'], list: regionCourses.slice(0, 5) },
    { title: ['Regional geopolitics', 'Geopolitik kawasan'], list: regionCourses.slice(5) },
    { title: ['Strategic competition', 'Persaingan strategis'], list: strategyCourses.slice(0, 6) },
    { title: ['Indonesia', 'Indonesia'], list: strategyCourses.slice(6) },
  ]
  for (const group of groups) {
    group.list = group.list.map((c) => (c === foundations ? c : extendCourse(c, cases[c.id])))
  }
  return groups
}
export const groups = /* @__PURE__ */ courseGroups()
export const courses = /* @__PURE__ */ groups.flatMap((group) => group.list)
export const lessonKey = (course: Course, index: number) =>
  course.id + '.' + course.lessons[index].id
export function findLesson(key?: string) {
  if (!key) return
  const course = courses.find((c) => key.startsWith(c.id + '.'))
  if (!course) return
  const index = course.lessons.findIndex((_, i) => lessonKey(course, i) === key)
  if (index >= 0) return { course, index, lesson: course.lessons[index], key }
}
