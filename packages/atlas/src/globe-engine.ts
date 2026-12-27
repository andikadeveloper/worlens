type Camera = Readonly<{ lon: number; lat: number; zoom: number }>

export function planFlight(current: Camera, target: Camera, opening: boolean) {
  const from = opening ? { lon: target.lon - 30, lat: target.lat - 14, zoom: target.zoom } : current
  // Cross the date line by the short arc, even after multiple keyboard turns.
  const delta = ((((target.lon - from.lon) % 360) + 540) % 360) - 180
  const duration = opening ? 1250 : 550
  const stationary = !delta && target.lat === from.lat && target.zoom === from.zoom
  function positionAt(elapsed: number): Camera {
    if (elapsed >= duration) return target
    const t = Math.max(0, elapsed / duration)
    const ease = 1 - (1 - t) ** 3
    return {
      lon: from.lon + delta * ease,
      lat: from.lat + (target.lat - from.lat) * ease,
      zoom: from.zoom + (target.zoom - from.zoom) * ease,
    }
  }
  return { from, duration, stationary, positionAt }
}

// The globe moves focus to the finder on Enter. Its repeats belong to the
// original press, not to the result now under the keyboard. Some IMEs report
// 229 on the boundary of composition before isComposing reflects it.
export function ignoreAtlasKey(event: KeyboardEvent) {
  return (
    event.defaultPrevented ||
    event.isComposing ||
    event.keyCode === 229 ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    (event.repeat && event.key === 'Enter')
  )
}

interface PointerSample {
  pointerId: number
  clientX: number
  clientY: number
  isPrimary: boolean
}

export class GlobeDrag {
  readonly pointerId: number
  readonly x: number
  readonly y: number
  readonly lon: number
  readonly lat: number
  moved = false

  constructor(start: PointerSample, lon: number, lat: number) {
    this.pointerId = start.pointerId
    this.x = start.clientX
    this.y = start.clientY
    this.lon = lon
    this.lat = lat
  }

  // Mouse and touch can both be primary. Only the original pointer may finish.
  owns(event: PointerSample) {
    return event.pointerId === this.pointerId
  }

  move(event: PointerSample, zoom: number, viewport: { readonly clientWidth: number }) {
    if (!event.isPrimary || !this.owns(event)) return null
    const dx = event.clientX - this.x,
      dy = event.clientY - this.y
    if (!this.moved && Math.hypot(dx, dy) < 5) return null
    const width = viewport.clientWidth
    if (!width) return null
    this.moved = true
    const k = 135 / zoom / width
    return {
      lon: (this.lon - dx * k) % 360,
      lat: Math.max(-89, Math.min(this.lat + dy * k, 89)),
    }
  }

  isTap(event: PointerSample) {
    return !this.moved && Math.hypot(event.clientX - this.x, event.clientY - this.y) < 6
  }
}

type Ring = readonly (readonly [number, number])[]
type Polygon = { readonly type: 'Polygon'; readonly coordinates: readonly Ring[] }
type Feature = {
  readonly geometry:
    Polygon | { readonly type: 'MultiPolygon'; readonly coordinates: readonly (readonly Ring[])[] }
}
type View = Pick<Camera, 'lon' | 'lat'> & { half: number; scale: number }
interface MotionPath {
  moveTo(x: number, y: number): void
  lineTo(x: number, y: number): void
  closePath(): void
}

const rad = Math.PI / 180
function unitVectors(ring: Ring) {
  const vectors = new Float32Array(3 * ring.length)
  let i = 0
  for (const [x, y] of ring) {
    const radius = Math.cos(y * rad)
    vectors[i++] = radius * Math.cos(x * rad)
    vectors[i++] = radius * Math.sin(x * rad)
    vectors[i++] = Math.sin(y * rad)
  }
  return vectors
}

function preparePolygons({ geometry }: Feature) {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  return polygons.map((coordinates) => ({
    polygon: { type: 'Polygon', coordinates } as const,
    vectors: coordinates.map(unitVectors),
  }))
}

export function createMotionRenderer() {
  const cache = new WeakMap<Feature, ReturnType<typeof preparePolygons>>()
  return function render(
    feature: Feature,
    { lon, lat, half, scale }: View,
    path: MotionPath,
    clip: (polygon: Polygon) => void,
  ) {
    let polygons = cache.get(feature)
    if (!polygons) {
      polygons = preparePolygons(feature)
      cache.set(feature, polygons)
    }
    const cx = Math.cos(lon * rad),
      sx = Math.sin(lon * rad),
      cy = Math.cos(lat * rad),
      sy = Math.sin(lat * rad)
    for (const { polygon, vectors } of polygons) {
      // The dot product with the camera direction identifies the visible side.
      const edge = vectors[0]
      let front = false,
        back = false
      for (let i = 0; i < edge.length; i += 3) {
        if ((edge[i] * cx + edge[i + 1] * sx) * cy + edge[i + 2] * sy > 0) front = true
        else back = true
        if (front && back) break
      }
      if (!front) continue
      if (back) {
        // Simplifying spherical rings before D3 clips can reverse island winding.
        clip(polygon)
        continue
      }
      for (const ring of vectors) {
        let px = 0,
          py = 0
        for (let i = 0; i < ring.length; i += 3) {
          const x = half + scale * (ring[i + 1] * cx - ring[i] * sx),
            y = half + scale * ((ring[i] * cx + ring[i + 1] * sx) * sy - ring[i + 2] * cy)
          if (!i) path.moveTo(x, y)
          else if (ring.length > 24 && Math.abs(px - x) + Math.abs(py - y) < 0.85) continue
          else path.lineTo(x, y)
          px = x
          py = y
        }
        path.closePath()
      }
    }
  }
}
