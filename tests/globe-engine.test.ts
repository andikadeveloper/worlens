import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createMotionRenderer, GlobeDrag, planFlight } from '../packages/atlas/src/globe-engine.ts'

test('camera eases across the date line and settles on the exact requested longitude', () => {
  const target = { lon: -170, lat: 20, zoom: 3 }
  const flight = planFlight({ lon: 170, lat: 4, zoom: 1 }, target, false)
  assert.deepEqual(flight.positionAt(-1), { lon: 170, lat: 4, zoom: 1 })
  assert.deepEqual(flight.positionAt(275), { lon: 187.5, lat: 18, zoom: 2.75 })
  assert.deepEqual(flight.positionAt(550), target)
  assert.deepEqual(flight.positionAt(800), target)
})

test('opening travel starts relative to the pair and keeps its magnification', () => {
  const target = { lon: 80, lat: 20, zoom: 1.3 }
  const flight = planFlight({ lon: 0, lat: 0, zoom: 1 }, target, true)
  assert.deepEqual(flight.from, { lon: 50, lat: 6, zoom: 1.3 })
  assert.deepEqual(flight.positionAt(625), { lon: 76.25, lat: 18.25, zoom: 1.3 })
  assert.equal(flight.duration, 1250)
})

test('full turns alone do not animate, but a change of zoom still does', () => {
  const from = { lon: 900, lat: -20, zoom: 1 }
  const target = { lon: -180, lat: -20, zoom: 1 }
  assert.equal(planFlight(from, target, false).stationary, true)
  assert.equal(planFlight(from, { ...target, zoom: 2 }, false).stationary, false)
})

function trace() {
  const commands: unknown[] = []
  return {
    commands,
    moveTo: (x: number, y: number) => commands.push(['move', x, y]),
    lineTo: (x: number, y: number) => commands.push(['line', x, y]),
    closePath: () => commands.push('close'),
    clip: (polygon: unknown) => commands.push(polygon),
  }
}

test('motion skips hidden islands and passes complete horizon polygons to the clipper in order', () => {
  const render = createMotionRenderer()
  const front = [
    [0, 0],
    [0, 30],
    [30, 0],
    [0, 0],
  ] as const
  const back = [
    [160, 0],
    [160, 30],
    [170, 0],
    [160, 0],
  ] as const
  const crossing = [
    [
      [80, 0],
      [80, 30],
      [110, 0],
      [80, 0],
    ],
    [
      [82, 2],
      [84, 2],
      [82, 4],
      [82, 2],
    ],
  ] as const
  const geometry = { type: 'MultiPolygon', coordinates: [[back], crossing, [front]] } as const
  const path = trace()
  render({ geometry }, { lon: 0, lat: 0, half: 100, scale: 80 }, path, path.clip)
  assert.deepEqual(path.commands, [
    { type: 'Polygon', coordinates: crossing },
    ['move', 100, 100],
    ['line', 100, 60],
    ['line', 140, 100],
    ['line', 100, 100],
    'close',
  ])
})

test('cached vectors are reprojected per view, thinning dense edges but retaining small holes', () => {
  const render = createMotionRenderer()
  const outer = [
    [0, 0],
    [0.25, 0],
    [0.5, 0],
    [0.75, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    [0, 0.9],
    [0, 0],
  ] as const
  const hole = [
    [0.1, 0.1],
    [0.1, 0.2],
    [0.2, 0.1],
    [0.1, 0.1],
  ] as const
  let reads = 0
  const feature = {
    get geometry() {
      reads++
      return { type: 'Polygon', coordinates: [outer, hole] } as const
    },
  }
  function draw(lon: number, scale: number) {
    const path = trace()
    render(feature, { lon, lat: 0, half: 100, scale }, path, path.clip)
    return path.commands
  }
  const small = draw(0, 60)
  assert.equal(small.length, 11) // five outer points, four hole points and two closes
  assert.equal(small[5], 'close')
  assert.equal(small[10], 'close')
  assert.equal(draw(0, 600).length, 15)
  assert.deepEqual(draw(180, 60), [])
  assert.equal(reads, 1)
})

const down = { pointerId: 7, isPrimary: true, clientX: 20, clientY: 30 }
const viewport = { clientWidth: 270 }

test('a different primary pointer cannot move or release the captured drag', () => {
  const drag = new GlobeDrag(down, 10, 0)
  const other = { ...down, pointerId: 8, clientX: 110 }
  assert.equal(drag.owns(other), false)
  assert.equal(drag.move(other, 2, viewport), null)
  assert.equal(drag.move({ ...down, isPrimary: false, clientX: 110 }, 2, viewport), null)
  assert.equal(drag.moved, false)
  assert.equal(drag.owns(down), true)
  assert.deepEqual(drag.move({ ...down, clientX: 40 }, 2, viewport), { lon: 5, lat: 0 })
})

test('zero-width moves neither start a drag nor update an active camera', () => {
  const drag = new GlobeDrag(down, 10, 0)
  const hidden = { clientWidth: 0 }
  const move = { ...down, clientX: 40 }
  assert.equal(drag.move(move, 2, hidden), null)
  assert.equal(drag.moved, false)
  assert.deepEqual(drag.move(move, 2, viewport), { lon: 5, lat: 0 })
  assert.equal(drag.move(down, 2, hidden), null)
  assert.equal(drag.isTap(down), false)
})

test('drag starts at five pixels and returning to the origin never restores a tap', () => {
  const drag = new GlobeDrag(down, 359, 88)
  assert.equal(drag.move({ ...down, clientX: 24 }, 1, viewport), null)
  assert.deepEqual(drag.move({ ...down, clientX: 17, clientY: 34 }, 1, viewport), {
    lon: 0.5,
    lat: 89,
  })
  assert.deepEqual(drag.move(down, 1, viewport), { lon: 359, lat: 88 })
  assert.equal(drag.isTap(down), false)
})

test('release without a move permits less than six pixels of tap drift', () => {
  const drag = new GlobeDrag(down, 10, 0)
  assert.equal(drag.isTap({ ...down, clientY: 35 }), true)
  assert.equal(drag.isTap({ ...down, clientY: 36 }), false)
})
