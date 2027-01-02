import type { Course, CourseLesson } from '../course-types.ts'
import type { Pair } from '../geopolitics.ts'

// Keep the evidence and its attribution together by pointing to the original
// reading. Exercises may change its assumptions, never its reported figures.
type Check = [question: Pair, answer: Pair, alternative: Pair, reasoning: Pair]
export type Workshop = [
  id: string,
  reading: string,
  title: Pair,
  hook: Pair,
  evidence: Pair,
  assignment: Pair,
  checks: [Check, Check, Check],
]

// A stable order keeps retries and a language switch on the same choices.
function answerIndex(key: string) {
  let value = 0
  for (const char of key) value = (value * 31 + char.charCodeAt(0)) >>> 0
  return value % 2
}

export function extendCourse(course: Course, workshops: Workshop[]): Course {
  const lessons = workshops.map<CourseLesson>((workshop, index) => {
    const [id, reading, title, hook, evidence, assignment, checks] = workshop
    const original = course.lessons.find((l) => l.id === reading)
    if (!original) throw Error(`Missing case reading: ${course.id}.${reading}`)
    return {
      id,
      title,
      hook,
      minutes: 8 + Math.floor(index / 3),
      sections: [
        { title: ['The case', 'Studi kasus'], body: evidence },
        { title: ['Your assignment', 'Tugasmu'], body: assignment },
      ],
      source: original.source,
      more: original.more,
      activity: {
        href: `#lesson=${course.id}.${reading}`,
        label: [`Revisit: ${original.title[0]}`, `Baca kembali: ${original.title[1]}`],
      },
      quiz: checks.map(([question, answer, alternative, why]) => {
        const correct = answerIndex(question[0])
        return {
          question,
          correct,
          options: correct ? [alternative, answer] : [answer, alternative],
          why,
        }
      }),
      cards: checks.map(([front, answer, , why]) => ({
        front,
        back: [`${answer[0]} — ${why[0]}`, `${answer[1]} — ${why[1]}`],
      })),
    }
  })
  return { ...course, lessons: course.lessons.concat(lessons) }
}
