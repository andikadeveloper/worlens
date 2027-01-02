import type { Pair } from './geopolitics.ts'

export interface CourseLesson {
  id: string
  title: Pair
  minutes: number
  hook: Pair
  sections: { title: Pair; body: Pair }[]
  source: { name: string; url: string }
  more?: { name: string; url: string }[]
  activity: { label: Pair; href: string }
  quiz: { question: Pair; options: Pair[]; correct: number; why: Pair }[]
  cards: { front: Pair; back: Pair }[]
}
export interface Course {
  id: string
  title: Pair
  summary: Pair
  lessons: CourseLesson[]
}
