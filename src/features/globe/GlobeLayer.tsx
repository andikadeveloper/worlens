import { useEffect, useRef, useState } from 'react'
import { geoGraticule10, geoOrthographic, geoPath, geoDistance } from 'd3-geo'
import { features } from './geometry'
import { anchors, pick } from './labels'

type Point = [number, number]
type Props = { places: string[]; selected?: string; onPick: (name: string) => void }
const grid = geoGraticule10()
const clamp = (x: number) => Math.max(-89, Math.min(89, x))
export default function GlobeLayer({ places, selected, onPick }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number; id: number; start: Point; moving: boolean } | null>(
    null,
  )
  const [zoom, scale] = useState(1)
  const [view, move] = useState<Point>([125, 10])
  const [hover, setHover] = useState('')
  const [available, enable] = useState(true)
  const hit = useRef<(x: number, y: number) => string | undefined>(() => undefined)
  useEffect(() => {
    const point = anchors.get(selected ?? '')
    move(point ? [point.lng, point.lat] : [125, 10])
    scale(1)
  }, [selected, places])
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      enable(false)
      return
    }
    // Reset for each projection, but ignore the observer's initial same-size notification.
    let lastSize: Point | undefined
    function draw(c: HTMLCanvasElement, g: CanvasRenderingContext2D) {
      const w = c.clientWidth,
        h = c.clientHeight
      if (!lastSize || w !== lastSize[0] || h !== lastSize[1]) {
        lastSize = [w, h]
        setHover('')
      }
      if (!w || !h) return
      const ratio = Math.min(devicePixelRatio, 2)
      c.width = Math.round(w * ratio)
      c.height = Math.round(h * ratio)
      g.scale(ratio, ratio)
      const center: Point = [w / 2, h / 2]
      const r = Math.min(w, h) * 0.47 * zoom
      const projection = geoOrthographic()
        .translate(center)
        .rotate([-view[0], -view[1]])
        .scale(r)
        .precision(0.45)
      const path = geoPath(projection, g)
      g.save()
      g.beginPath()
      g.arc(...center, r, 0, Math.PI * 2)
      g.clip()
      g.fillStyle = '#153f48'
      g.fillRect(0, 0, w, h)
      g.beginPath()
      path(grid)
      g.strokeStyle = '#35616a'
      g.lineWidth = 0.55
      g.stroke()
      const marked = new Set(places)
      for (const f of features) {
        const name = f.properties.name
        g.beginPath()
        path(f)
        g.fillStyle = name === selected ? '#f4b65d' : marked.has(name) ? '#e3d3a7' : '#86ada0'
        g.fill()
        g.lineWidth = 0.65
        g.strokeStyle = '#285451'
        g.stroke()
      }
      const shade = g.createRadialGradient(w * 0.36, h * 0.33, 0, ...center, r)
      shade.addColorStop(0, '#ffffff1c')
      shade.addColorStop(0.8, '#072c3205')
      shade.addColorStop(1, '#001d3350')
      g.fillStyle = shade
      g.fillRect(0, 0, w, h)
      g.restore()
      const pins: { name: string; x: number; y: number }[] = []
      for (const name of [...marked]
        .filter((n) => n !== selected)
        .concat(selected ? [selected] : [])) {
        const anchor = anchors.get(name)
        if (!anchor) continue
        const pos: Point = [anchor.lng, anchor.lat]
        if (geoDistance(pos, view) > 1.52) continue
        const point = projection(pos)
        if (!point) continue
        const [x, y] = point
        pins.push({ name, x, y })
        g.beginPath()
        g.arc(x, y, name === selected ? 7 : 4.7, 0, 2 * Math.PI)
        g.fillStyle = '#b13b1f'
        g.fill()
        g.strokeStyle = '#fff7e6'
        g.lineWidth = 2
        g.stroke()
      }
      hit.current = (x, y) => {
        let best = 14,
          match: string | undefined
        for (const pin of pins) {
          const d = Math.hypot(pin.x - x, pin.y - y)
          if (d < best) {
            best = d
            match = pin.name
          }
        }
        if (match) return match
        if (Math.hypot(x - center[0], y - center[1]) > r) return
        const point = projection.invert?.([x, y])
        return point ? pick(point) : undefined
      }
    }
    draw(canvas, ctx)
    const observer = new ResizeObserver(() => draw(canvas, ctx))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [view, zoom, places, selected])
  if (!available) return <p>Globe unavailable. Use Find a country to explore the atlas.</p>
  return (
    <div className="orb">
      <canvas
        ref={ref}
        tabIndex={0}
        role="img"
        aria-label="World globe. Drag or use arrow keys to rotate. Use Find a country for keyboard selection."
        onKeyDown={(e) => {
          const [x, y] = view
          const next: Record<string, Point> = {
            ArrowLeft: [x - 15, y],
            ArrowRight: [x + 15, y],
            ArrowUp: [x, clamp(y + 10)],
            ArrowDown: [x, clamp(y - 10)],
          }
          if (next[e.key]) {
            e.preventDefault()
            move(next[e.key])
          }
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, start: view, moving: false }
          setHover('')
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) {
            if (e.pointerType === 'mouse')
              setHover(hit.current(e.nativeEvent.offsetX, e.nativeEvent.offsetY) ?? '')
            return
          }
          if (e.pointerId !== d.id) return
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y
          if (Math.hypot(dx, dy) > 4) d.moving = true
          if (d.moving) {
            const speed = 145 / (e.currentTarget.clientWidth * zoom)
            move([d.start[0] - dx * speed, clamp(d.start[1] + dy * speed)])
          }
        }}
        onPointerLeave={() => setHover('')}
        onLostPointerCapture={(e) => {
          if (drag.current?.id === e.pointerId) drag.current = null
        }}
        onPointerUp={(e) => {
          const d = drag.current
          if (!d || d.id !== e.pointerId) return
          drag.current = null
          if (!d.moving) {
            const name = hit.current(e.nativeEvent.offsetX, e.nativeEvent.offsetY)
            if (name) onPick(name)
          }
        }}
      />
      {(hover || selected) && <span className="location">{hover || selected}</span>}
      <div className="zoom">
        <button
          aria-label="Zoom in"
          disabled={zoom >= 3}
          onClick={() => scale(Math.min(3, zoom + 0.5))}
        >
          +
        </button>
        <button
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => scale(Math.max(1, zoom - 0.5))}
        >
          −
        </button>
      </div>
    </div>
  )
}
