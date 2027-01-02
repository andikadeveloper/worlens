import { say as t } from './locale.ts'
import type { Course, CourseLesson } from './course-types.ts'
import { createCourseReview, intervals, today, type Completion } from './course-review.ts'

const storageKey = 'worlens.courses.1'
const maxLength = 65536
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

type Progress = {
  last: string | null
  bookmarks: string[]
  completed: Record<string, Completion>
}
type Grant = { generation: string; copy: string }
const empty = (): Progress => ({ last: null, bookmarks: [], completed: {} })
function bounded(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= max
}
function record(value: unknown, size?: number): value is Record<string, unknown> {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    (size === undefined || Object.keys(value).length === size)
  )
}
function restore(raw: string, lessons: Map<string, CourseLesson>) {
  if (raw.length > maxLength) return
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return
  }
  const known = (key: unknown): key is string => typeof key === 'string' && lessons.has(key)
  if (
    !record(data, 5) ||
    data.enabled !== true ||
    typeof data.generation !== 'string' ||
    !uuid.test(data.generation) ||
    !(data.last === null || known(data.last)) ||
    !Array.isArray(data.bookmarks) ||
    data.bookmarks.length > lessons.size ||
    !data.bookmarks.every(known) ||
    new Set(data.bookmarks).size !== data.bookmarks.length ||
    !record(data.completed)
  )
    return
  const progress: Progress = { last: data.last, bookmarks: data.bookmarks, completed: {} }
  for (const [key, result] of Object.entries(data.completed)) {
    const lesson = lessons.get(key)
    if (
      !lesson ||
      !record(result, 2) ||
      !bounded(result.best, lesson.quiz.length) ||
      !Array.isArray(result.cards) ||
      result.cards.length !== lesson.cards.length ||
      !result.cards.every(
        (card: unknown) =>
          record(card, 2) && bounded(card.day, 999999) && bounded(card.step, intervals.length - 1),
      )
    )
      return
    progress.completed[key] = { best: result.best, cards: result.cards }
  }
  return { progress, grant: { generation: data.generation, copy: raw } }
}

export function createCourseProgress(courses: Course[]) {
  const lessons = new Map<string, CourseLesson>(
    courses.flatMap((course) =>
      course.lessons.map((lesson) => [`${course.id}.${lesson.id}`, lesson] as const),
    ),
  )
  let progress = empty()
  const review = createCourseReview(
    lessons,
    () => progress.completed,
    () => void write('update'),
  )
  let grant: Grant | undefined
  let writing = 0
  let warning: 'conflict' | 'unavailable' | undefined
  let pending = false
  const statuses = new Set<() => void>()
  const notify = () => statuses.forEach((render) => render())
  function pause(reason: typeof warning) {
    grant = undefined
    warning = reason
    notify()
  }
  if (typeof window !== 'undefined') {
    try {
      if (!window.navigator.locks?.request) pause('unavailable')
      else {
        const raw = window.localStorage.getItem(storageKey)
        if (raw !== null) {
          const loaded = restore(raw, lessons)
          if (loaded) {
            progress = loaded.progress
            grant = loaded.grant
          } else pause('unavailable')
        }
      }
    } catch {
      pause('unavailable')
    }
    window.addEventListener('storage', (e) => {
      if (!grant || (e.key !== storageKey && e.key !== null)) return
      try {
        if (window.localStorage.getItem(storageKey) !== grant.copy) pause('conflict')
      } catch {
        pause('unavailable')
      }
    })
  }

  async function write(action: 'update' | 'enable' | 'stop' | 'reset', onReset?: () => void) {
    const active = grant
    const automatic = action === 'update'
    // The lock callback can install a grant before the request promise settles.
    if (automatic ? !active : pending) return
    let target: string | null | undefined = active?.copy
    if (action === 'reset') {
      // Bind confirmation to this grant, or the exact copy (even malformed) when paused.
      try {
        target ??= window.localStorage.getItem(storageKey)
      } catch {
        // Still allow clearing this tab, but never delete an unreadable target.
      }
      if (
        !window.confirm(
          t(
            'Clear course progress in this tab and delete the saved course copy?',
            'Hapus kemajuan kursus di tab ini dan salinan kursus yang tersimpan?',
          ),
        )
      )
        return
    }
    if (!automatic) {
      pending = true
      // Withdraw synchronously. An earlier update may still be waiting for this lock.
      grant = undefined
      if (action === 'reset') {
        progress = empty()
        review.reset()
        // Back can reopen a lesson while deletion waits for the lock.
        onReset?.()
      }
      notify()
    }
    writing++
    try {
      await window.navigator.locks.request(storageKey, () => {
        if (automatic && active !== grant) return
        const live = window.localStorage.getItem(storageKey)
        if (action === 'reset' || action === 'stop') {
          // Withdrawal covers concurrent edits under this grant, never a new opt-in.
          if (target === undefined) return pause('unavailable')
          if (live !== null && live !== target) {
            const generation = target && restore(target, lessons)?.grant.generation
            if (!generation || restore(live, lessons)?.grant.generation !== generation)
              return pause('conflict')
          }
          window.localStorage.removeItem(storageKey)
        } else {
          if (automatic && live !== active?.copy) return pause('conflict')
          if (
            !automatic &&
            live !== null &&
            !window.confirm(
              t(
                'Replace the saved course progress with this tab’s progress?',
                'Ganti kemajuan kursus yang tersimpan dengan kemajuan di tab ini?',
              ),
            )
          )
            return pause('conflict')
          const generation = active?.generation ?? window.crypto.randomUUID()
          const copy = JSON.stringify({ enabled: true, generation, ...progress })
          if (!uuid.test(generation) || copy.length > maxLength) return pause('unavailable')
          if (copy !== live) window.localStorage.setItem(storageKey, copy)
          grant = { generation, copy }
        }
        warning = undefined
      })
    } catch {
      if (!automatic || grant === active) pause('unavailable')
    } finally {
      writing--
      if (!automatic) pending = false
      notify()
    }
  }
  function mountSettings(panel: HTMLElement, onReset?: () => void) {
    const section = document.createElement('section')
    section.className = 'courseStorage'
    section.innerHTML = `<h2>${t('Course progress', 'Kemajuan kursus')}</h2>
      <p>${t('Saving includes your last lesson, bookmarks, best scores and flashcard schedule. Anyone using this browser profile can see them.', 'Jika disimpan, pengguna profil peramban ini dapat melihat pelajaran terakhir, penanda, skor terbaik, dan jadwal kartu belajarmu.')}</p>
      <p role="status" data-course-storage></p>
      <button type="button" class="pill" data-save-courses></button>
      <button type="button" class="plain" data-reset-courses>${t('Clear course progress', 'Hapus kemajuan kursus')}</button>`
    panel.append(section)
    const save = section.querySelector<HTMLButtonElement>('[data-save-courses]')!
    const reset = section.querySelector<HTMLButtonElement>('[data-reset-courses]')!
    const note = section.querySelector('[data-course-storage]')!
    function render() {
      save.disabled = reset.disabled = pending
      save.setAttribute('aria-pressed', String(!!grant))
      save.textContent = grant
        ? t('Stop saving and delete course copy', 'Berhenti menyimpan dan hapus salinan kursus')
        : t('Save course progress in this browser', 'Simpan kemajuan kursus di peramban ini')
      note.textContent = pending
        ? t('Updating…', 'Memperbarui…')
        : warning === 'unavailable'
          ? t(
              'Storage unavailable or unreadable. This tab only. An older copy may remain.',
              'Penyimpanan tidak tersedia atau tidak terbaca. Hanya di tab ini. Salinan lama mungkin masih ada.',
            )
          : warning === 'conflict'
            ? t(
                'Another tab changed the copy. Saving here has stopped.',
                'Tab lain mengubah salinan. Penyimpanan di sini dihentikan.',
              )
            : grant
              ? t(
                  'Saving in this browser. Daily quiz answers stay in this tab.',
                  'Disimpan di peramban ini. Jawaban kuis harian tetap di tab ini.',
                )
              : t(
                  'This tab only. Reloading clears unsaved progress.',
                  'Hanya di tab ini. Kemajuan yang belum disimpan akan hilang saat dimuat ulang.',
                )
    }
    async function apply(button: HTMLButtonElement, action: 'enable' | 'stop' | 'reset') {
      const focused = document.activeElement === button
      await write(action, onReset)
      if (focused && button.isConnected && document.activeElement === document.body)
        button.focus({ preventScroll: true })
    }
    // A cross-tab withdrawal can change the label while Space or a pointer is held.
    let intent: boolean | undefined
    save.onpointerdown = () => {
      intent = !!grant
    }
    save.onkeydown = (event) => {
      if (event.key !== ' ' && event.key !== 'Enter') return
      if (event.repeat) event.preventDefault()
      else intent = !!grant
    }
    save.onclick = () => {
      const unchanged = intent === undefined || intent === !!grant
      intent = undefined
      if (unchanged) void apply(save, grant ? 'stop' : 'enable')
    }
    reset.onclick = () => void apply(reset, 'reset')
    statuses.add(render)
    render()
    return () => {
      save.onpointerdown = save.onkeydown = save.onclick = reset.onclick = null
      statuses.delete(render)
      section.remove()
    }
  }
  return {
    mountSettings,
    mountReview: review.mount,
    visit(key: string) {
      if (!lessons.has(key) || progress.last === key) return
      progress.last = key
      void write('update')
    },
    last: () => progress.last ?? undefined,
    toggleBookmark(key: string) {
      if (!lessons.has(key)) return
      const index = progress.bookmarks.indexOf(key)
      if (index === -1) progress.bookmarks.push(key)
      else progress.bookmarks.splice(index, 1)
      void write('update')
    },
    bookmarked: (key: string) => progress.bookmarks.includes(key),
    finish(key: string, correct: number) {
      const lesson = lessons.get(key)
      if (!lesson || !bounded(correct, lesson.quiz.length)) return
      const result = progress.completed[key]
      if (result && result.best >= correct) return
      progress.completed[key] = {
        best: correct,
        cards: result?.cards ?? lesson.cards.map(() => ({ day: today(), step: 0 })),
      }
      review.refresh()
      void write('update')
    },
    score: (key: string) => (lessons.has(key) ? progress.completed[key]?.best : undefined),
    due: review.due,
    busy: () =>
      review.busy() ||
      !!writing ||
      (!grant &&
        !!(progress.last || progress.bookmarks.length || Object.keys(progress.completed).length)),
  }
}

export type CourseProgress = ReturnType<typeof createCourseProgress>
