import { chapterView, drawLevel, slideNav } from './level-story.ts'
import {
  attempt,
  caseVariant,
  lessonId,
  nextLesson,
  recordStory,
  type Progress,
} from '../../domain/src/progression.ts'
import { say as t } from './locale.ts'
import { sceneContent, type VisualState } from './visual-scenes.ts'
import type { StreamCore } from './feed-map.ts'
import type { AtlasSnapshot } from './atlas-types.ts'
import { ranks } from './geopolitics.ts'

function freshView(): VisualState {
  return { slide: 0, horizon: 7, delay: 0, gate: '', load: 0, delivered: false }
}

// Only outcomes and dates join the opt-in learning record. Swipes, drafts and
// retries stay with this visit, even when the reader changes language.
export function createSeries(
  current: () => Progress,
  change: (p: Progress) => void,
  today: () => number,
) {
  let cursor: number | undefined, anchor: symbol | undefined
  let requested = false,
    manual = false,
    recording = false,
    advanced = false,
    canPractice = false
  let first = 0,
    last = 3,
    offered = -1,
    generation = 0,
    newVisit = true
  let requestedLevel: number | undefined
  let replay = false
  let chapter: ReturnType<typeof chapterView> | undefined
  const skipped = new Set<number>()
  let skippedDay = -1
  const empty = Symbol()
  const stops = new Map<
    symbol,
    {
      chapter: typeof chapter
      first: number
      last: number
      manual: boolean
      advanced: boolean
      views: VisualState[]
    }
  >()
  let views = Array.from({ length: 5 }, freshView)
  function reset() {
    generation++
    skipped.clear()
    chapter = requestedLevel = undefined
    stops.clear()
    replay = false
    cursor = anchor = undefined
    requested = manual = recording = false
    offered = -1
    views = Array.from({ length: 5 }, freshView)
  }
  function start(adaptive: boolean, n?: number, revisit = false) {
    replay = revisit
    requestedLevel = n
    requested = true
    const p = current()
    if (adaptive && !p.paused && !p.active) change({ ...p, active: true })
  }
  // A new visit to Home can offer a delayed check. Slide redraws, Back and
  // translation must leave the current exercise and its draft intact.
  function arrive(restore?: () => void) {
    newVisit = !restore
    if (!requested) restore?.()
  }
  function checkpoint(visit = empty) {
    if (!anchor || visit !== anchor) {
      // An ordinary story can later become the anchor of an explicit visit.
      // Restoring its history entry must still show the original card.
      const revision = generation
      return () => {
        if (revision === generation && visit === anchor) cursor = undefined
      }
    }
    const snapshot = {
      generation,
      chapter,
      slide: chapter?.slide,
      anchor,
      cursor,
      first,
      last,
      manual,
      advanced,
      views,
      slides: views.map((view) => view.slide),
    }
    return () => {
      if (snapshot.generation !== generation) return
      chapter = snapshot.chapter
      if (chapter) chapter.slide = snapshot.slide ?? 0
      ;({ anchor, cursor, first, last, manual, advanced, views } = snapshot)
      views.forEach((view, i) => (view.slide = snapshot.slides[i]))
    }
  }
  function deferred() {
    if (skippedDay !== today()) {
      skippedDay = today()
      skipped.clear()
    }
    return skipped
  }
  function recommendation(scope: 'home' | 'promotion' = 'home') {
    return nextLesson(current(), today(), deferred(), scope)
  }
  function suggest() {
    const p = current()
    return p.active && !p.paused ? recommendation() : undefined
  }
  function preview(visit: symbol) {
    if (anchor === visit) return cursor
    return
  }
  function offerAfter(position: number) {
    const p = current()
    return position === 2 && !anchor && !p.active && !p.paused && !p.series
  }
  function enter(token: symbol | undefined, adaptive: boolean, hidden: boolean) {
    const visit = token ?? empty
    if (!token && !requested && anchor !== empty) return
    const p = current()
    canPractice = adaptive && !p.paused
    recording = p.active && canPractice
    const due =
      !requested &&
      recording &&
      newVisit &&
      p.series &&
      p.series.dock === null &&
      today() - p.series.day >= 2 &&
      offered !== today()
    const introduce = newVisit && !anchor && recording && !p.series && !hidden
    newVisit = false
    const prior = stops.get(visit)
    if (prior && !due && (replay || (!requested && visit !== anchor))) {
      ;({ chapter, first, last, manual, advanced, views } = prior)
      anchor = visit
      cursor = replay ? first : undefined
    } else if (requested || due || introduce) {
      chapter = requestedLevel === undefined ? undefined : chapterView(requestedLevel, p, today())
      anchor = visit
      manual = requested
      advanced = (p.depth ?? p.rank) >= 3
      first = chapter ? 5 : due ? 4 : 0
      last = chapter ? 6 : due ? 4 : 3
      if (due) offered = today()
      cursor = first
      views = Array.from({ length: 5 }, freshView)
      stops.set(visit, { chapter, first, last, manual, advanced, views })
      const oldest = stops.keys().next().value
      if (oldest && stops.size > 80) stops.delete(oldest)
    }
    requestedLevel = undefined
    replay = requested = false
    if (anchor !== visit || (!manual && !recording)) return
    if (cursor !== undefined && recording) {
      const story = ['hormuz-week', 'lesson-ports', 'lesson-farms'][cursor]
      if (story) change(recordStory(p, story, false))
    }
    return { index: cursor, first, last }
  }
  function move(index: number) {
    const p = current()
    if (recording && index === 3 && !p.series)
      change({ ...p, series: { day: today(), bridge: null, dock: null } })
    if (
      recording &&
      cursor === 6 &&
      index > last &&
      chapter &&
      chapter.judged === undefined &&
      Math.floor(chapter.n / 5) <= p.rank
    ) {
      deferred().add(chapter.n)
    }
    cursor = index > last ? undefined : index
  }
  function score(key: 'bridge' | 'dock', correct: boolean) {
    const p = current()
    if (!canPractice) return
    const result = p.series ?? { day: today(), bridge: null, dock: null }
    if (result[key] !== null) return
    change({ ...p, active: true, series: { ...result, [key]: correct }, xp: p.xp + 15 })
  }
  function turn(delta: number) {
    if (cursor === 5 && chapter) {
      const next = chapter.slide + delta
      if (next < 0 || next > 2) return false
      chapter.slide = next
      return true
    }
    if (cursor === undefined || cursor > 2) return false
    const view = views[cursor],
      dest = view.slide + delta
    if (dest < 0 || dest >= (cursor === 0 ? 5 : 4)) return false
    view.slide = dest
    return true
  }
  function draw(
    index: number,
    preview: boolean,
    core: StreamCore,
    d3: AtlasSnapshot['d3'],
    redraw: () => void,
    step: (d: number) => void,
    upcoming?: number,
  ) {
    if (index >= 5) {
      const view = upcoming === undefined ? chapter! : chapterView(upcoming, current(), today())
      const id = lessonId(view.n)
      const eligible =
        canPractice &&
        view.variant === caseVariant(current(), id, today()) &&
        Math.floor(view.n / 5) <= current().rank &&
        (current().cases[id]?.last ?? -1) < today()
      return drawLevel(
        view,
        index === 6,
        preview,
        eligible,
        (pass) => {
          const before = current()
          if (!eligible || before.paused || view.variant !== caseVariant(before, id, today()))
            return false
          const after = attempt(before, id, pass, today())
          if (after === before) return false
          change(after)
          return true
        },
        redraw,
        () => step(1),
      )
    }
    const p = current(),
      view = views[index]
    const name = [advanced ? 'strategy' : 'hormuz', 'ports', 'farms', 'crossing', 'dock'][index]
    const page = document.createElement('article')
    if (preview) {
      page.dataset.preview = name
      page.inert = true
      page.setAttribute('aria-hidden', 'true')
    } else {
      page.dataset.card = 'visual-' + name
      page.dataset.lessonStory = name
    }
    page.className = 'feedScene visualStory'
    const {
      title,
      art,
      body,
      options = '',
      feedback = '',
      description,
    } = sceneContent(name, view, core, d3)
    const count = index === 0 ? 5 : 4
    const check = index >= 3
    const source = index === 0 && !advanced
    page.innerHTML = `<div class="feedVisual lessonArt" role="group" aria-label="${description}">${art}</div>
    <div class="lessonText">
    <div class="lessonOverline"><span>${check ? t('Field exercise', 'Latihan lapangan') : t('Trade routes', 'Jalur perdagangan') + ' · ' + (index + 1) + ' / 3'}</span>
    <span>${source && view.slide !== 4 ? 'Jan–Jun 2025' : t('Scenario', 'Skenario')}</span></div>
    <h1 tabindex="-1">${title}</h1><p>${body}</p>${options}
    ${feedback ? `<p data-explanation tabindex="-1" role="status">${feedback}</p>` : ''}
    ${check ? '' : slideNav(view.slide, count)}
    ${index === 0 ? `<div class="lessonSources">${source ? `<a class="feedSource" target="_blank" rel="noopener noreferrer" href="https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints">EIA · Jan–Jun 2025</a>` : `<a href="#simulation">${t('Oil simulation', 'Simulasi minyak')}</a>`}<a href="#topic=routes&route=hormuz">${t('View on Globe', 'Lihat di Globe')}</a></div>` : ''}
    <div class="storyFoot"><a class="learnRank" href="#progress">${t(...ranks[p.rank])} · ${p.xp} XP</a>
    <button data-advance-story>${t('Next story', 'Cerita berikutnya')} <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 1v13m-6-6 6 6 6-6"/></svg></button></div></div>`
    if (index === 3) {
      const task = page.querySelector<HTMLElement>('.lessonArt')!
      // Place the question before the controls in reading order. The live
      // retry hint precedes the same buttons for keyboard and spoken feedback.
      const section = page.querySelector('.lessonText')!
      section.insertBefore(task, section.querySelector('.storyFoot'))
    }
    if (preview) return page
    page.onclick = (event) => {
      const button = event.target instanceof window.Element ? event.target.closest('button') : null
      if (!button || !page.isConnected || button.disabled) return
      const data = button.dataset
      const focus = Object.entries(data)[0]
      if ('advanceStory' in data) return step(1)
      if ('nextSlide' in data || 'prevSlide' in data) {
        if (turn('nextSlide' in data ? 1 : -1)) redraw()
        return
      }
      if (data.horizon) view.horizon = Number(data.horizon)
      if (data.delay) view.delay = Number(data.delay)
      if (data.crossing) {
        view.gate = data.crossing
        score('bridge', view.gate === 'east')
      }
      if ('add' in data) view.load = Math.min(view.load + 10, 80)
      if ('subtract' in data) view.load = Math.max(0, view.load - 10)
      if ('submitLoad' in data) {
        score('dock', view.load === 30)
        view.delivered = true
      }
      redraw()
      const frame = document.querySelector('[data-lesson-story]')
      if (data.crossing || 'submitLoad' in data)
        frame?.querySelector<HTMLElement>('[data-explanation]')?.focus()
      else
        Array.from(frame?.querySelectorAll('button') ?? [])
          .find((b) => b.dataset[focus[0]] === focus[1])
          ?.focus()
    }
    return page
  }
  return {
    suggest,
    recommendation,
    revisit: (visit: symbol) => stops.get(visit)?.chapter?.n,
    reset,
    start,
    enter,
    turn,
    draw,
    move,
    checkpoint,
    arrive,
    offerAfter,
    preview,
  }
}
