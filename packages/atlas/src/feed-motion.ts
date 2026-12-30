// Drag the current scene and exactly one inert neighbour. Only a settled change
// commits a skip. Leave pinch, dialogs and overflow inside a reading to the UA.
export function bindMotion(
  root: HTMLElement,
  box: HTMLElement,
  current: HTMLElement,
  canMove: (forward: boolean) => boolean,
  preview: (direction: number) => { mount: () => HTMLElement; commit: () => void } | undefined,
  horizontal?: (direction: number) => void,
) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let neighbour: { page: HTMLElement; commit: () => void } | undefined
  let direction = 0,
    distance = 0,
    frame = 0
  type Source = 'mouse' | 'pen' | 'touch'
  let drag:
    | {
        source: Source
        target: EventTarget | null
        retired?: boolean
        id: number
        x: number
        y: number
        last: number
        time: number
        speed: number
        up: boolean
        down: boolean
        axis?: 'horizontal' | 'vertical'
      }
    | undefined
  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    neighbour?.page.remove()
    neighbour = undefined
    direction = distance = 0
    current.style.removeProperty('transform')
    current.style.removeProperty('--drift')
  }
  function release() {
    if (drag?.source === 'touch') {
      document.removeEventListener('touchstart', interruptTouch, true)
      drag.target?.removeEventListener('touchend', endTouch)
      drag.target?.removeEventListener('touchcancel', endTouch)
    }
    drag = undefined
  }
  function reset() {
    release()
    clear()
  }
  function retireDrag() {
    if (!(drag?.target instanceof window.HTMLCanvasElement)) return
    // Keep the reservation and capture transfer until this contact ends. A
    // keyboard turn must neither resume its swipe nor admit a second device.
    drag.retired = true
    clear()
  }
  function prepare(sign: number) {
    if (sign === direction) return
    clear()
    direction = sign
    const target = preview(sign)
    if (target) neighbour = { page: target.mount(), commit: target.commit }
  }
  function translate(el: HTMLElement, offset: number) {
    el.style.transform = `translate3d(0,${offset}px,0)`
    if (!reduced.matches) el.style.setProperty('--drift', `${-offset * 0.09}px`)
  }
  function shift(amount: number) {
    distance = amount
    translate(current, -amount)
    if (neighbour)
      translate(
        neighbour.page,
        direction > 0 ? current.offsetHeight - amount : -neighbour.page.offsetHeight - amount,
      )
  }
  function settle(change: boolean) {
    if (!neighbour) {
      clear()
      return
    }
    const { page, commit } = neighbour
    const sign = direction
    const origin = distance
    const end = change
      ? sign * (sign > 0 ? current.offsetHeight - root.scrollTop : page.offsetHeight)
      : 0
    const begin = window.performance.now()
    const duration = Math.min(260, 105 + Math.abs(end - origin) * 0.23)
    function draw(now: number) {
      if (!box.isConnected) {
        clear()
        return
      }
      const p = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - begin) / duration))
      if (p < 1) {
        shift(origin + (end - origin) * (1 - (1 - p) ** 3))
        frame = requestAnimationFrame(draw)
        return
      }
      clear()
      if (change) commit()
    }
    draw(begin)
  }
  function step(sign: number) {
    if (drag) return
    reset()
    if (reduced.matches) {
      preview(sign)?.commit()
      return
    }
    prepare(sign)
    settle(true)
  }
  const slides = (target: EventTarget | null) =>
    horizontal && !(target instanceof window.HTMLCanvasElement)
  function begin(point: Touch | PointerEvent, time: number, source: Source) {
    reset()
    drag = {
      target: point.target,
      id: 'identifier' in point ? point.identifier : point.pointerId,
      x: point.clientX,
      y: point.clientY,
      last: point.clientY,
      time,
      speed: 0,
      up: canMove(true),
      down: canMove(false),
      source,
    }
  }
  function lockAxis(point: Touch | PointerEvent) {
    const from = drag
    if (!from || from.axis) return
    const dy = from.y - point.clientY,
      dx = from.x - point.clientX
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return
    // The map still owns the pointer when the reader stops tracking its movement.
    if (Math.abs(dx) >= Math.abs(dy)) {
      from.axis = 'horizontal'
      if (slides(from.target) && from.source === 'mouse') box.setPointerCapture(from.id)
      return
    }
    if (!(dy > 0 ? from.up : from.down)) {
      release()
      return
    }
    from.axis = 'vertical'
    if (from.source === 'mouse') box.setPointerCapture(from.id)
  }
  function move(e: TouchEvent | PointerEvent, point: Touch | PointerEvent) {
    lockAxis(point)
    const from = drag
    if (horizontal && from?.axis === 'horizontal' && slides(from.target) && e.cancelable)
      e.preventDefault()
    if (from?.axis !== 'vertical') return
    const dy = from.y - point.clientY
    e.preventDefault()
    // A reversal can clear the preview but still starts the next velocity sample.
    from.speed = (from.last - point.clientY) / Math.max(1, e.timeStamp - from.time)
    from.time = e.timeStamp
    from.last = point.clientY
    const sign = Math.sign(dy)
    if (!sign || !(dy > 0 ? from.up : from.down)) {
      clear()
      return
    }
    prepare(sign)
    if (neighbour) shift(sign * Math.min(Math.abs(dy), root.clientHeight))
  }
  function finish(now: number, y: number, x: number) {
    const from = drag
    release()
    if (
      horizontal &&
      from?.axis === 'horizontal' &&
      slides(from.target) &&
      !from.retired &&
      Math.abs(x - from.x) > 48
    ) {
      clear()
      horizontal(Math.sign(from.x - x))
      return
    }
    if (from?.axis !== 'vertical' || from.retired) {
      clear()
      return
    }
    // Release can be the last sample. Measure toward the displayed neighbour only;
    // a duplicate coordinate must not erase the last move's flick velocity.
    const elapsed = now - from.time
    const speed = y === from.last ? from.speed : (from.last - y) / Math.max(1, elapsed)
    const flick = elapsed < 100 && direction * speed > 0.55
    const progress = Math.min(direction * (from.y - y), root.clientHeight)
    settle(
      canMove(direction > 0) && progress > (flick ? 42 : Math.min(140, root.clientHeight * 0.24)),
    )
  }
  function interruptTouch(e: TouchEvent) {
    if (
      drag?.source !== 'touch' ||
      drag.retired ||
      (!slides(drag.target) && drag.axis === 'horizontal')
    )
      return
    if (e.touches.length < 2 || !Array.from(e.touches).some((t) => t.identifier === drag?.id))
      return reset()
    // Preserve a possible globe turn, but never resume paging or admit a
    // competing device until the original contact ends or cancels.
    if (!drag.axis && drag.target instanceof window.HTMLCanvasElement) drag.axis = 'horizontal'
    else drag.retired = true
    clear()
  }
  box.ontouchstart = (e) => {
    // A dismissed dialog can receive the final touch on a detached target.
    if (e.target instanceof window.Element && e.target.closest('dialog')) return
    const t = e.touches[0]
    if (drag || e.touches.length !== 1 || !t) return
    begin(t, e.timeStamp, 'touch')
    // The final event still reaches the original target when an action replaces
    // it (e.g. Save replaces the share field), but no longer bubbles to the frame.
    t.target.addEventListener('touchend', endTouch, { passive: true })
    t.target.addEventListener('touchcancel', endTouch, { passive: true })
    // The next finger can land outside the frame or even outside the reader.
    document.addEventListener('touchstart', interruptTouch, {
      capture: true,
      passive: true,
      once: true,
    })
  }
  box.addEventListener(
    'touchmove',
    (e) => {
      const t = changedTouch(e)
      if (!t || drag?.retired) return
      if (drag?.axis === 'horizontal' && !slides(drag.target)) {
        // A late vertical pan would cancel the globe's pointer. Leave pinch alone.
        if (
          e.touches.length === 1 &&
          e.cancelable &&
          t.target instanceof window.HTMLCanvasElement &&
          Math.abs(t.clientY - drag.y) > Math.abs(t.clientX - drag.x)
        )
          e.preventDefault()
        return
      }
      if (e.touches.length !== 1 || !e.cancelable) return interruptTouch(e)
      move(e, t)
    },
    { passive: false },
  )
  function changedTouch(e: TouchEvent) {
    const from = drag
    if (from?.source !== 'touch') return
    return Array.from(e.changedTouches).find((t) => t.identifier === from.id)
  }
  function endTouch(e: Event) {
    if (!(e instanceof window.TouchEvent)) return
    const t = changedTouch(e)
    if (!t) return
    if (e.type === 'touchcancel' || e.touches.length || !e.composedPath().includes(box)) reset()
    else finish(e.timeStamp, t.clientY, t.clientX)
  }
  function startPointer(e: PointerEvent) {
    // Each device can be primary. Reject a second pointer before
    // it reaches the map, even after a swipe has taken capture from it.
    if (drag) {
      if (e.target instanceof window.HTMLCanvasElement) e.stopPropagation()
      return
    }
    if (frame) reset()
    if (
      (e.pointerType !== 'mouse' && e.pointerType !== 'pen') ||
      !e.isPrimary ||
      e.button !== 0 ||
      !(e.target instanceof window.Element) ||
      !e.target.closest('.feedVisual') ||
      e.target.closest('button,a')
    )
      return
    // A pen reserves the canvas for rotation, not a new way to page the feed.
    if (e.pointerType === 'pen' && !(e.target instanceof window.HTMLCanvasElement)) return
    begin(e, e.timeStamp, e.pointerType)
  }
  function ownsPointer(e: PointerEvent) {
    return (
      drag && drag.source !== 'touch' && drag.source === e.pointerType && drag.id === e.pointerId
    )
  }
  box.addEventListener('pointerdown', startPointer, { capture: true })
  box.onpointermove = (e) => {
    if (drag?.retired) return
    // The captured globe can turn before the first touchmove. Use that same
    // pointer sample for intent, but only a cancelable touchmove may page.
    if (
      drag?.source === 'touch' &&
      e.pointerType === 'touch' &&
      e.isPrimary &&
      e.target instanceof window.HTMLCanvasElement &&
      e.target.hasPointerCapture(e.pointerId)
    )
      lockAxis(e)
    if (ownsPointer(e) && e.pointerType === 'mouse') move(e, e)
  }
  box.onpointerup = (e) => {
    if (ownsPointer(e)) finish(e.timeStamp, e.clientY, e.clientX)
  }
  box.onlostpointercapture = (e) => {
    if (ownsPointer(e) && (e.target === box || drag?.axis !== 'vertical')) reset()
  }
  box.onpointercancel = (e) => {
    if (ownsPointer(e)) reset()
  }
  box.onpointerleave = (e) => {
    if (ownsPointer(e) && drag?.axis !== 'vertical') reset()
  }
  return { step, reset, retireDrag, isHeld: () => !!drag }
}
