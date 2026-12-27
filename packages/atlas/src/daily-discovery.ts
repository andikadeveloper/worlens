const dayMs = 86_400_000

export function mountDailyDiscovery(slot: HTMLElement, dailyPick: (day: number) => string) {
  let renderedDay: number | undefined
  // Mouse, touch and pen can each have a primary press at the same time.
  const presses = new Map<string, number>()
  const releaseTimers = new Map<number, number>()
  let legacyPointer: number | undefined
  let timer: number

  function retireRelease(pointerId: number) {
    // A click without an ID is only safe immediately after an unambiguous release.
    legacyPointer = undefined
    window.clearTimeout(releaseTimers.get(pointerId))
    return releaseTimers.delete(pointerId)
  }

  function resetPointers() {
    presses.clear()
    for (const id of releaseTimers.keys()) retireRelease(id)
  }

  function refresh() {
    const now = Date.now()
    const day = Math.floor(now / dayMs)
    window.clearTimeout(timer)
    timer = window.setTimeout(refresh, (day + 1) * dayMs - now)
    if (renderedDay === day) return false
    renderedDay = day
    resetPointers()
    // Replace the button itself: a held Space must not activate a different view.
    const focused = slot.contains(document.activeElement)
    slot.innerHTML = dailyPick(day)
    if (focused) slot.querySelector('button')?.focus({ preventScroll: true })
    return true
  }

  const controller = new AbortController()
  const options = { signal: controller.signal }
  window.addEventListener('focus', refresh, options)
  document.addEventListener(
    'visibilitychange',
    () => {
      if (!document.hidden) refresh()
    },
    options,
  )
  // A touch release can dispatch a click on the replacement button. Keyboard
  // and assistive clicks have no pointer press (detail === 0).
  const capture = { ...options, capture: true }
  window.addEventListener(
    'pointerdown',
    (event) => {
      // A new gesture may reuse an ID before its previous click arrived.
      retireRelease(event.pointerId)
      if (!event.isPrimary || !['mouse', 'touch', 'pen'].includes(event.pointerType)) return
      presses.delete(event.pointerType)
      if (event.button === 0 && event.composedPath().includes(slot))
        presses.set(event.pointerType, event.pointerId)
    },
    capture,
  )
  // Retire presses even when the pointer leaves the card. Only the matching
  // release on this card may authorize the subsequent pointer click.
  function finish(event: PointerEvent) {
    const { pointerId, pointerType } = event
    retireRelease(pointerId)
    if (presses.get(pointerType) !== pointerId) return
    presses.delete(pointerType)
    if (event.type === 'pointerup' && event.composedPath().includes(slot)) {
      // Allow delayed touch clicks, but expire a release that produced none.
      const expiry = window.setTimeout(() => retireRelease(pointerId), 500)
      releaseTimers.set(pointerId, expiry)
      if (releaseTimers.size === 1) legacyPointer = pointerId
    }
  }
  window.addEventListener('pointerup', finish, capture)
  window.addEventListener('pointercancel', finish, capture)
  slot.addEventListener(
    'click',
    (event) => {
      // Input can arrive before the timeout when a suspended tab wakes up.
      if (refresh()) return event.stopPropagation()
      if (event.detail === 0 || !('PointerEvent' in window)) return
      // Older browsers send MouseEvent clicks without a pointer ID.
      const id = 'pointerId' in event ? event.pointerId : legacyPointer
      if (typeof id !== 'number' || !retireRelease(id)) event.stopPropagation()
    },
    options,
  )
  slot.addEventListener(
    'keydown',
    (event) => {
      if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
    },
    options,
  )
  refresh()
  return () => {
    controller.abort()
    resetPointers()
    window.clearTimeout(timer)
  }
}
