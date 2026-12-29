import type { AtlasPlace, AtlasSnapshot } from './atlas-types.ts'
import type { FeedScene } from './feed-scenes.ts'
import type { FeedCard } from './feed-catalog.ts'
import { say } from './locale.ts'
import { motionLand } from './globe.ts'
import { createMotionRenderer } from './globe-engine.ts'

const renderMotion = /* @__PURE__ */ createMotionRenderer()

export interface StreamCore {
  readonly places: readonly AtlasPlace[]
  readonly byID: ReadonlyMap<string, AtlasPlace>
  name(p: AtlasPlace): string
  esc(text: string): string
}

export interface MapFrame {
  description: string
  readings?: FeedScene['readings']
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
  const grid = d3.geoGraticule().step(card.id === 'hormuz-week' ? [5, 5] : [15, 15])()
  const outlines = core.places.map(({ f }) => (motionLand(f) ? f : null))
  const hormuz = card.id === 'hormuz-week'
  const comparison = route.length === 2 && card.format !== 'history'
  const picks = canvas.closest('.feedVisual')?.querySelector<HTMLElement>('.feedPicks')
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
  function destination() {
    const { places, points } = frame
    const selected = places.findIndex((p) => p.id === frame.focus)
    const pair = points.length > 1 && (comparison || selected < 0)
    const distance = pair ? d3.geoDistance(points[0], points[1]) : 0
    // Nudge towards the guess, never turn the other answer over the horizon.
    const bias = Math.min(0.09, (Math.PI - distance) / 8)
    const center: [number, number] = hormuz
      ? [56.45, 26.55]
      : pair
        ? d3.geoInterpolate(
            points[0],
            points[1],
          )(0.5 + (selected < 0 ? 0 : selected ? bias : -bias))
        : points[Math.max(0, selected)]
    return { center, distance, zoom: frame.focus || frame.readings ? 1.12 : 1 }
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const duration = parseFloat(window.getComputedStyle(canvas).getPropertyValue('--dur-reveal'))
  let pose = destination(),
    flight = 0,
    progress = 1
  function interrupt() {
    cancelAnimationFrame(flight)
    flight = 0
    progress = 1
  }
  function fly(next: MapFrame) {
    interrupt()
    cancelAnimationFrame(pending)
    pending = 0
    drag = undefined
    const start = { ...pose, center: [pose.center[0] - angle, pose.center[1]] as [number, number] }
    // A pointer can interrupt before the first animation frame.
    pose = start
    angle = 0
    frame = resolve(next)
    canvas.setAttribute('aria-label', frame.description)
    const target = destination()
    const travel = d3.geoInterpolate(start.center, target.center)
    const begin = window.performance.now()
    function step(now: number) {
      const t =
        reduced.matches || !(duration > 0) ? 1 : Math.max(0, Math.min(1, (now - begin) / duration))
      progress = t * t * (3 - 2 * t)
      pose =
        t === 1
          ? target
          : {
              center: travel(progress),
              zoom: start.zoom + (target.zoom - start.zoom) * progress,
              distance: start.distance + (target.distance - start.distance) * progress,
            }
      draw()
      flight = t === 1 ? 0 : requestAnimationFrame(step)
    }
    if (reduced.matches || !(duration > 0)) step(begin)
    else flight = requestAnimationFrame(step)
  }
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const moving = progress < 1
    const full = Math.min(2, window.devicePixelRatio || 1, 1200 / Math.max(w, h))
    const ratio = moving ? Math.min(1.25, full * 0.9) : full
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const { places, points } = frame
    const { center, zoom, distance } = pose
    const room = Math.max(130, (picks?.offsetTop || h) - 8)
    const overview = !hormuz && (comparison || (route.length === 1 && card.format !== 'map'))
    const radius = hormuz
      ? w * 3
      : overview
        ? Math.min(
            zoom * 0.435 * Math.min(w, room),
            (w * 0.32) / Math.max(0.15, Math.sin(distance / 2)),
          )
        : Math.min(w * 0.93, h * 0.67, (w * 0.36) / Math.max(0.15, Math.sin(distance / 2)))
    const x = w * 0.46,
      y = overview ? room / 2 : h * 0.49
    const projection = d3
      .geoOrthographic()
      .rotate([angle - center[0], -center[1], 0])
      .scale(radius)
      .translate([x, y])
      .precision(0.65)
      .clipExtent([
        [0, 0],
        [w, h],
      ])
    const path = d3.geoPath(projection, ctx)
    ctx.fillStyle = '#06121e'
    ctx.fillRect(0, 0, w, h)
    if (!hormuz) {
      const glow = ctx.createRadialGradient(x, y, radius - 1, x, y, radius * 1.35)
      glow.addColorStop(0, '#4ab6ff96')
      glow.addColorStop(0.15, '#2087d247')
      glow.addColorStop(1, '#0c609900')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)
      // Fixed backdrop: no timers, no random shimmer on redraw.
      ctx.fillStyle = '#cef7ff8c'
      for (let i = 1; i <= 180; i++) {
        const size = i % 7 ? 0.8 : 1.5
        ctx.fillRect(
          (((i * 97.37) % 100) * w) / 100,
          (((i * i * 31.71) % 100) * h) / 100,
          size,
          size,
        )
      }
      ctx.beginPath()
      ctx.ellipse(x, y, radius * 1.44, radius * 0.73, -0.53, 0, Math.PI * 2)
      ctx.lineWidth = 1
      ctx.strokeStyle = '#c2fbff2e'
      ctx.stroke()
    }
    const ocean = ctx.createRadialGradient(
      x - radius * 0.38,
      y - radius * 0.5,
      0,
      x,
      y,
      radius * 1.35,
    )
    ocean.addColorStop(0, '#549cb1')
    ocean.addColorStop(0.22, '#19567b')
    ocean.addColorStop(0.72, '#092d4a')
    ocean.addColorStop(1, '#041928')
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fillStyle = ocean
    ctx.fill()
    ctx.beginPath()
    path(grid)
    ctx.strokeStyle = '#b8e4f52d'
    ctx.lineWidth = 0.8
    ctx.stroke()
    const land = ctx.createLinearGradient(
      x - radius * 0.4,
      y - radius,
      x + radius * 0.4,
      y + radius,
    )
    land.addColorStop(0, '#81bbaa')
    land.addColorStop(0.5, '#347774')
    land.addColorStop(1, '#123b4c')
    // The shared motion projection uses a square viewport. Offset only its
    // fast path; D3 already has the rectangular translation for clipped land.
    const view = { lon: center[0] - angle, lat: center[1], half: x, scale: radius }
    const pen = {
      moveTo: (a: number, b: number) => ctx.moveTo(a, b + y - x),
      lineTo: (a: number, b: number) => ctx.lineTo(a, b + y - x),
      closePath: () => ctx.closePath(),
    }
    for (const [i, place] of core.places.entries()) {
      const index = places.indexOf(place)
      ctx.beginPath()
      const outline = outlines[i]
      if (moving && outline) {
        renderMotion(outline, view, pen, (polygon) => {
          const geometry = outline.geometry
          const coordinates =
            geometry.type === 'Polygon'
              ? geometry.coordinates
              : geometry.coordinates.find((rings) => rings === polygon.coordinates)
          if (coordinates) path({ type: 'Polygon', coordinates })
        })
      } else path(place.f)
      ctx.fillStyle = index < 0 ? (hormuz ? '#926947' : land) : index === 1 ? '#94e4d7' : palette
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
    shade.addColorStop(0.6, '#03142014')
    shade.addColorStop(0.92, '#02102391')
    shade.addColorStop(0.977, '#2da7f065')
    shade.addColorStop(1, '#93dfffb0')
    ctx.fillStyle = shade
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
    if (!hormuz) {
      const rim = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius)
      rim.addColorStop(0, '#e1ffff')
      rim.addColorStop(0.42, '#9ae6ff')
      rim.addColorStop(1, '#18528750')
      ctx.strokeStyle = rim
      ctx.lineWidth = 2
      ctx.stroke()
    }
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
    const markers = (hormuz ? [[56.45, 26.55]] : points).map(([lon, lat]) =>
      d3.geoDistance([center[0] - angle, center[1]], [lon, lat]) > Math.PI / 2
        ? null
        : projection([lon, lat]),
    )
    const upper = (markers[0]?.[1] ?? 0) <= (markers[1]?.[1] ?? Infinity) ? 0 : 1
    const size = w > 500 ? 16 : 13
    ctx.font = `700 ${size}px "DM Sans", sans-serif`
    const readings = frame.readings ?? []
    const names = places.map((p) =>
      frame.secret ? '' : (frame.tag ?? (hormuz ? 'Hormuz' : core.name(p))),
    )
    // Shared width gives both bars the same zero and maximum, even with long names.
    const width = Math.min(
      w - 74,
      Math.max(
        ...names.concat(readings.map((row) => row.text)).map((s) => ctx.measureText(s).width),
      ) + 24,
    )
    for (const [index, pos] of markers.entries()) {
      if (!pos) continue
      const [cx, cy] = pos
      const color = index ? '#94e4d7' : palette
      ctx.beginPath()
      ctx.arc(cx, cy, 9, 0, Math.PI * 2)
      ctx.fillStyle = '#041523'
      ctx.fill()
      ctx.lineWidth = 1.5
      ctx.strokeStyle = '#efffff'
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx, cy, 4, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
      if (frame.secret || cx < 0 || cx > w || cy < 0 || cy > h) continue
      const text = names[index]
      const rows = comparison ? readings.slice(index, index + 1) : readings
      const height = 28 + rows.length * (size + 13)
      const direction = index === upper ? -1 : 1
      const left = Math.max(8, Math.min(w - width - 64, cx - width / 2 + direction * radius * 0.35))
      const top =
        direction < 0 ? Math.max(6, cy - height - 32) : Math.min(room - height - 4, cy + 32)
      const middle = left + width / 2
      ctx.beginPath()
      const dx = middle - cx,
        dy = top + height / 2 - cy
      const length = Math.max(1, Math.hypot(dx, dy))
      ctx.moveTo(cx + (dx * 9) / length, cy + (dy * 9) / length)
      ctx.lineTo(middle, top + height / 2)
      ctx.lineWidth = 3
      ctx.strokeStyle = '#041623a0'
      ctx.stroke()
      ctx.strokeStyle = color
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.fillStyle = '#041623f5'
      ctx.beginPath()
      ctx.roundRect(left, top, width, height, 9)
      ctx.fill()
      ctx.strokeStyle = color + '99'
      ctx.stroke()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = color
      ctx.fillText(text, middle, top + 14, width - 16)
      for (const [i, row] of rows.entries()) {
        const bottom = top + 28 + (i + 1) * (size + 13)
        ctx.fillStyle = '#fff'
        ctx.fillText(row.text, middle, bottom - 21, width - 16)
        ctx.fillStyle = '#395364'
        ctx.fillRect(left + 10, bottom - 9, width - 20, 4)
        ctx.fillStyle = i ? '#94e4d7' : color
        ctx.fillRect(left + 10, bottom - 9, (width - 20) * row.share * progress, 4)
      }
    }
  }
  function turn(next: number) {
    interrupt()
    // A keyboard turn supersedes the held pointer’s starting angle.
    drag = undefined
    if (!interacted && angle !== next) {
      interacted = true
      interact()
    }
    angle = next
    cancelAnimationFrame(pending)
    pending = 0
    draw()
  }
  function resetView() {
    pose = destination()
    turn(0)
  }
  canvas.onpointerdown = (e) => {
    if (drag || !e.isPrimary || e.button !== 0) return
    if (flight) {
      interrupt()
      draw()
    }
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
    if (!pending)
      pending = requestAnimationFrame(() => {
        pending = 0
        draw()
      })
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
    if (!e.detail) resetView()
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
    if (e.key === 'ArrowLeft') turn(angle - 20)
    else if (e.key === 'ArrowRight') turn(angle + 20)
    else resetView()
  }
  canvas.setAttribute('aria-label', frame.description)
  draw()
  return {
    draw() {
      if (!flight && !pending) draw()
    },
    finish() {
      if (!flight) return
      interrupt()
      pose = destination()
      draw()
    },
    cancelDrag() {
      if (drag && canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id)
      drag = undefined
    },
    update: fly,
    destroy() {
      interrupt()
      cancelAnimationFrame(pending)
      drag = undefined
    },
  }
}
