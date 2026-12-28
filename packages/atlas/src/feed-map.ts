import type { AtlasPlace, AtlasSnapshot } from './atlas-types.ts'
import type { FeedCard } from './feed-catalog.ts'
import { say } from './locale.ts'

export interface StreamCore {
  readonly places: readonly AtlasPlace[]
  readonly byID: ReadonlyMap<string, AtlasPlace>
  name(p: AtlasPlace): string
  esc(text: string): string
}

export interface MapFrame {
  description: string
  tag?: string
  focus?: string
  secret?: boolean
  level?: number
}

// A scene owns its camera. Panning is horizontal; vertical intent is owned by
// the reader. Keep the world still until a gesture or a dated selection.
export function mountMap(
  canvas: HTMLCanvasElement,
  core: StreamCore,
  d3: AtlasSnapshot['d3'],
  card: FeedCard,
  initial: MapFrame,
  interact: () => void,
) {
  const context = canvas.getContext('2d')
  const route = card.countries.flatMap((id) => core.byID.get(id) ?? [])
  const centers = route.map((p) => d3.geoCentroid(p.f))
  if (!context || !route.length || centers.some((p) => !p.every(Number.isFinite))) {
    canvas.hidden = true
    return
  }
  const ctx = context
  const hormuz = card.id === 'hormuz-week'
  const coal = card.id === 'indonesia-coal-exports'
  const palette = getComputedColor()
  function getComputedColor() {
    return window.getComputedStyle(canvas).getPropertyValue('--accent').trim() || '#ffcf74'
  }
  // An explainer can focus a party outside the linked route. Start each
  // selection from the route so a previous party never stays highlighted.
  function resolve(frame: MapFrame) {
    const focus = frame.focus && !frame.secret ? core.byID.get(frame.focus) : undefined
    if (focus && !route.includes(focus)) {
      const point = d3.geoCentroid(focus.f)
      if (point.every(Number.isFinite))
        return {
          ...frame,
          places: [...route, focus],
          points: [...centers, point],
          description: `${say('Map focus', 'Fokus peta')}: ${core.name(focus)} · ${frame.description}`,
        }
    }
    return { ...frame, places: route, points: centers }
  }
  let frame = resolve(initial),
    angle = 0,
    interacted = false,
    pending = 0
  let drag: { id: number; x: number; y: number; start: number; locked: boolean } | undefined
  function draw() {
    pending = 0
    canvas.setAttribute('aria-label', frame.description)
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(2, window.devicePixelRatio || 1, 1200 / Math.max(w, h))
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const { places, points } = frame
    const selected = places.findIndex((p) => p.id === frame.focus)
    const pair = points.length > 1 && selected < 0
    const center = hormuz
      ? [56.45, 26.55]
      : selected >= 0
        ? points[selected]
        : coal
          ? [123, -11]
          : pair
            ? d3.geoInterpolate(points[0], points[1])(0.5)
            : points[0]
    const distance = pair ? d3.geoDistance(points[0], points[1]) : 0
    const radius = hormuz
      ? w * 3
      : coal
        ? Math.min(0.86 * w, 0.63 * h)
        : Math.min(w * 0.93, h * 0.67, (w * 0.36) / Math.max(0.15, Math.sin(distance / 2)))
    const x = w * 0.46,
      y = h * 0.49
    const projection = d3
      .geoOrthographic()
      .rotate([angle - center[0], -center[1], coal ? -10 : 0])
      .scale(radius)
      .translate([x, y])
      .precision(0.65)
      .clipExtent([
        [0, 0],
        [w, h],
      ])
    const path = d3.geoPath(projection, ctx)
    ctx.fillStyle = '#061b2b'
    ctx.fillRect(0, 0, w, h)
    const ocean = ctx.createRadialGradient(
      x - radius * 0.38,
      y - radius * 0.5,
      0,
      x,
      y,
      radius * 1.35,
    )
    ocean.addColorStop(0, '#276381')
    ocean.addColorStop(0.72, '#0c344c')
    ocean.addColorStop(1, '#041928')
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fillStyle = ocean
    ctx.fill()
    ctx.beginPath()
    path(d3.geoGraticule().step(hormuz ? [5, 5] : [15, 15])())
    ctx.strokeStyle = '#b8e4f52d'
    ctx.lineWidth = 0.8
    ctx.stroke()
    for (const place of core.places) {
      const index = places.indexOf(place)
      ctx.beginPath()
      path(place.f)
      ctx.fillStyle =
        index < 0 ? (hormuz ? '#926947' : '#256961') : index === 1 ? '#94e4d7' : palette
      // A time scene changes the intensity of the entire country, not the
      // location of a forest, mine or other feature inside it.
      if (index === 0 && frame.level !== undefined) {
        ctx.fillStyle = '#245c52'
        ctx.fill()
        ctx.globalAlpha = 0.32 + 0.68 * frame.level
        ctx.fillStyle = palette
      }
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.lineWidth = index < 0 ? 0.65 : 1.1
      ctx.strokeStyle = index < 0 ? '#021a2b99' : '#fffad19a'
      ctx.stroke()
    }
    const shade = ctx.createRadialGradient(x, y, 0, x, y, radius)
    shade.addColorStop(0, '#ffffff08')
    shade.addColorStop(0.68, '#03142018')
    shade.addColorStop(0.96, '#021023ab')
    shade.addColorStop(1, '#91eceb88')
    ctx.fillStyle = shade
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
    if (hormuz) {
      ctx.beginPath()
      path({
        type: 'LineString',
        coordinates: [
          [55.6, 26.7],
          [56.45, 26.55],
          [57, 25.4],
        ],
      })
      ctx.strokeStyle = '#ffbc6270'
      ctx.lineWidth = 15
      ctx.stroke()
      ctx.lineWidth = 4
      ctx.strokeStyle = palette
      ctx.stroke()
    }
    for (const [index, point] of (hormuz ? [[56.45, 26.55]] : points).entries()) {
      if (d3.geoDistance([center[0] - angle, center[1]], [point[0], point[1]]) > Math.PI / 2)
        continue
      const pos = projection([point[0], point[1]])
      if (!pos) continue
      const [cx, cy] = pos
      const color = index ? '#94e4d7' : palette
      ctx.beginPath()
      ctx.arc(cx, cy, 9, 0, Math.PI * 2)
      ctx.fillStyle = '#051422ba'
      ctx.fill()
      ctx.lineWidth = 1.5
      ctx.strokeStyle = color
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx, cy, 4, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
      if (frame.secret || cx < 0 || cx > w || cy < 0 || cy > h) continue
      const text = frame.tag ?? (hormuz ? 'Hormuz' : core.name(places[index]))
      ctx.font = `700 ${w > 500 ? 16 : 13}px "DM Sans", sans-serif`
      const width = Math.min(w * 0.55, ctx.measureText(text).width + 20)
      const left = Math.max(6, Math.min(w - width - 58, cx - width / 2))
      const top = cy + (index === 0 || cy > h * 0.61 ? -47 : 17)
      if (top < 0 || top + 28 > h) continue
      ctx.fillStyle = '#041623ed'
      ctx.beginPath()
      ctx.roundRect(left, top, width, 28, 8)
      ctx.fill()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = color
      ctx.fillText(text, left + width / 2, top + 14, width - 16)
    }
  }
  function turn(next: number) {
    // A keyboard turn supersedes the held pointer’s starting angle.
    drag = undefined
    if (!interacted && angle !== next) {
      interacted = true
      interact()
    }
    angle = next
    cancelAnimationFrame(pending)
    draw()
  }
  canvas.onpointerdown = (e) => {
    if (drag || !e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: angle, locked: false }
  }
  canvas.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.locked) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return
      if (Math.abs(dy) > Math.abs(dx)) {
        drag = undefined
        return
      }
      drag.locked = true
    }
    angle = drag.start + (dx * (hormuz ? 20 : 118)) / canvas.clientWidth
    if (!interacted) {
      interacted = true
      interact()
    }
    if (!pending) pending = requestAnimationFrame(draw)
  }
  function endDrag(e: PointerEvent) {
    if (drag?.id !== e.pointerId) return
    drag = undefined
    if (pending) turn(angle)
  }
  canvas.onpointerup = endDrag
  canvas.onpointercancel = endDrag
  canvas.onlostpointercapture = endDrag
  canvas.onclick = (e) => {
    if (!e.detail) turn(0)
  }
  canvas.onkeydown = (e) => {
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      !['Home', 'ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(e.key)
    )
      return
    e.preventDefault()
    e.stopPropagation()
    turn(e.key === 'ArrowLeft' ? angle - 20 : e.key === 'ArrowRight' ? angle + 20 : 0)
  }
  draw()
  return {
    draw,
    cancelDrag() {
      if (drag && canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id)
      drag = undefined
    },
    update(next: MapFrame) {
      frame = resolve(next)
      angle = 0
      drag = undefined
      draw()
    },
    destroy() {
      cancelAnimationFrame(pending)
      drag = undefined
    },
  }
}
