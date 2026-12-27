const globe = $('#globe'),
  ctx = globe.getContext('2d'),
  tip = $('#tip'),
  proj = d3.geoOrthographic().clipAngle(90).precision(0.5),
  grid = d3.geoGraticule().step([20, 20])(),
  clamp = (n, x, y) => Math.max(x, Math.min(n, y))
let pendingTap = null,
  drag = null,
  zoom = 1,
  lon = 55,
  lat = 27,
  hover = null,
  paths = [],
  choose = () => {},
  memo = '',
  raf = 0
const globeLabels = [document.createElement('button'), document.createElement('button')]
function globePair() {
  return openingIDs().map((id) => byID.get(id))
}
const globeCenters = new Map()
function globeCenter(p) {
  if (!globeCenters.has(p)) globeCenters.set(p, d3.geoCentroid(p.f))
  return globeCenters.get(p)
}
function globePin(x, y, size, color) {
  ctx.beginPath()
  ctx.arc(x, y, size, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
}
// Buttons are the visible labels, not transparent hit regions. Only the
// leaders and their projected anchors live on the canvas.
function placeGlobeLabels(pins, w, r) {
  if (!pins.length) {
    for (const button of globeLabels) button.remove()
    return
  }
  const frame = globe.parentElement.getBoundingClientRect(),
    box = globe.getBoundingClientRect(),
    controls = $('.map .zoom').getBoundingClientRect(),
    dx = box.x - frame.x,
    dy = box.y - frame.y,
    maxX = Math.min(frame.width, controls.width ? controls.x - frame.x - 4 : frame.width),
    size = w >= 400 ? 16 : w >= 240 ? 13 : 11,
    font = `700 ${size}px "DM Sans", sans-serif`,
    occupied = [],
    spots = pins.map((p) => {
      const center = globeCenter(p),
        [x, y] = proj(center)
      return d3.geoDistance(center, [lon, lat]) < Math.PI / 2 &&
        Math.hypot(x - w / 2, y - w / 2) <= r &&
        x + dx < maxX
        ? { x, y }
        : null
    })
  ctx.save()
  ctx.font = font
  for (let [i, button] of globeLabels.entries()) {
    if (!spots[i]) {
      button.remove()
      continue
    }
    const p = pins[i],
      { x, y } = spots[i],
      other = spots[1 - i],
      color = landing ? ['#ffcf74', '#a2e9f9'][i] : i ? '#ffcd55' : '#ffffff',
      winner = landing && $('#discover').dataset.winner === p.id,
      title = landing ? openingName(p.id) : name(p),
      badge = winner ? '✓' : landing || pins.length > 1 ? 'AB'[i] : '',
      width = Math.min(
        Math.max(44, Math.ceil(ctx.measureText(title).width) + (badge ? size + 34 : 22)),
        maxX - 6,
      ),
      side = x < w / 2 ? -1 : 1,
      spread = w >= 400 ? 76 : 40,
      near = other && Math.abs(other.x - x) < Math.max(width, 85),
      vertical = near && y > other.y ? 1 : -1
    let pos
    // Fan out close pairs (e.g. France/UK); try the opposite edge when
    // zoom or rotation pushes the preferred site out of the viewport.
    for (const direction of [vertical, -vertical]) {
      const top = clamp(
        y + dy + direction * (w >= 400 ? 79 : w >= 240 ? 56 : 47) - 22,
        2,
        frame.height - 46,
      )
      for (const offset of [side * spread, -side * spread, 0]) {
        const left = clamp(x + dx + offset - width / 2, 2, maxX - width - 2)
        if (
          occupied.some(
            (q) => left < q.right + 4 && left + width > q.left - 4 && Math.abs(q.top - top) < 48,
          )
        )
          continue
        if (
          spots.some(
            (pt) =>
              pt &&
              pt.x + dx > left - 9 &&
              pt.x + dx < left + width + 9 &&
              pt.y + dy > top - 9 &&
              pt.y + dy < top + 53,
          )
        )
          continue
        pos = { left, top, right: left + width }
        break
      }
      if (pos) break
    }
    if (pos) {
      occupied.push(pos)
      const { left, top } = pos
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x, y + (top + 22 - dy - y) * 0.3)
      ctx.lineTo(left + width / 2 - dx, top + 22 - dy)
      ctx.lineWidth = 3.4
      ctx.strokeStyle = '#0b2637'
      ctx.stroke()
      ctx.lineWidth = 1.5
      ctx.strokeStyle = '#fff'
      ctx.stroke()
      const key = [p.id, title, badge, color, size, width, landing, isIndonesian()].join('/')
      if (button.dataset.labelKey !== key) {
        // A held Space belongs to the original country, not its A/B slot.
        if (button.dataset.globePlace && button.dataset.globePlace !== p.id) {
          button.remove()
          button = globeLabels[i] = document.createElement('button')
        }
        button.dataset.labelKey = key
        button.dataset.globePlace = p.id
        button.type = 'button'
        button.style.cssText = `position:absolute;left:0;top:0;z-index:2;display:flex;align-items:center;gap:5px;height:44px;width:${width}px;white-space:nowrap;padding:0 8px;border-radius:24px;box-shadow:0 2px 6px #00162155;background:${winner ? '#006455' : '#fff'};color:${winner ? 'white' : '#102939'};font:${font};border:1px solid ${winner ? '#adffe1' : '#28455142'}`
        button.innerHTML =
          (badge
            ? `<b style="display:grid;place-items:center;flex:none;border-radius:50%;width:${size + 7}px;height:${size + 7}px;color:#102939;background:${color};box-shadow:0 0 0 1px #10293930">${badge}</b>`
            : '') + `<span style="overflow:hidden;text-overflow:ellipsis">${esc(title)}</span>`
        button.setAttribute(
          'aria-label',
          (landing ? say('Explore', 'Jelajahi') : say('Center on', 'Pusatkan pada')) + ' ' + title,
        )
        button.onpointerdown = interruptGlobe
        button.onclick = () => {
          if (!button.isConnected) return
          if (landing && !questionIsCurrent()) return refreshQuestion()
          if (landing) return choose(p, 'globe')
          moveGlobe(...globeCenter(p), zoom)
        }
      }
      button.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`
      if (!button.isConnected) {
        if (i === 0 && globeLabels[1].isConnected) globeLabels[1].before(button)
        else globe.parentElement.append(button)
      }
    } else button.remove()
    globePin(x, y, w >= 400 ? 16 : 10, color + '52')
    globePin(x, y, w >= 400 ? 8 : 5.5, '#092634')
    globePin(x, y, w >= 400 ? 6 : 4, '#fff')
    globePin(x, y, w >= 400 ? 4.5 : 3, winner ? '#087260' : color)
  }
  ctx.restore()
}
// Keep the original spherical rings intact: simplifying a small island before
// clipping can reverse its winding and fill the ocean instead. Cache unit
// vectors for motion; D3 still clips the horizon and draws every resting hit map.
const motionPolygons = new Map()
function motionPath(feature, half, scale) {
  const rad = Math.PI / 180
  if (!motionPolygons.has(feature)) {
    const { type, coordinates } = feature.geometry
    const polygons = type === 'Polygon' ? [coordinates] : coordinates
    motionPolygons.set(
      feature,
      polygons.map((rings) => ({
        polygon: { type: 'Polygon', coordinates: rings },
        vectors: rings.map((ring) => {
          const v = new Float32Array(3 * ring.length)
          let i = 0
          for (const [x, y] of ring) {
            const radius = Math.cos(y * rad)
            v[i++] = radius * Math.cos(x * rad)
            v[i++] = radius * Math.sin(x * rad)
            v[i++] = Math.sin(y * rad)
          }
          return v
        }),
      })),
    )
  }
  const path = new Path2D(),
    cx = Math.cos(lon * rad),
    sx = Math.sin(lon * rad),
    cy = Math.cos(lat * rad),
    sy = Math.sin(lat * rad)
  for (const { polygon, vectors } of motionPolygons.get(feature)) {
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
      d3.geoPath(proj, path)(polygon)
      continue
    }
    for (const ring of vectors) {
      let px, py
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
  return path
}
function draw() {
  cancelAnimationFrame(raf)
  raf = 0
  let w = globe.clientWidth
  if (!w) return
  let r = w * 0.487,
    moving = sample && !!(globeFlight || drag?.moved),
    d = moving ? Math.min(1.5, devicePixelRatio) : Math.max(2, Math.min(devicePixelRatio, 3)),
    s = Math.round(d * w)
  if (globe.width !== s) globe.width = globe.height = s
  ctx.setTransform(s / w, 0, 0, s / w, 0, 0)
  ctx.clearRect(0, 0, w, w)
  const key = [lon, lat, zoom, w, moving].join('/')
  if (memo !== key) {
    memo = key
    proj
      .rotate([-lon, -lat])
      .translate([w / 2, w / 2])
      .scale(r * zoom)
    let collect = (f) => {
      let path = new Path2D()
      d3.geoPath(proj, path)(f)
      return path
    }
    paths = places.map((p) => [p, moving ? motionPath(p.f, w / 2, r * zoom) : collect(p.f)])
    paths.grid = collect(grid)
  }
  ctx.save()
  ctx.beginPath()
  ctx.arc(w / 2, w / 2, r, 0, Math.PI * 2)
  ctx.clip()
  if (sample) {
    const sea = ctx.createRadialGradient(w * 0.27, w * 0.18, 0, w / 2, w / 2, r)
    sea.addColorStop(0, '#2c859b')
    sea.addColorStop(0.47, '#175578')
    sea.addColorStop(0.83, '#123861')
    sea.addColorStop(1, '#0c2548')
    ctx.fillStyle = sea
  } else ctx.fillStyle = '#1c414a'
  ctx.fillRect(0, 0, w, w)
  ctx.strokeStyle = sample ? '#b9e8ff54' : '#77929866'
  ctx.lineWidth = 0.55
  ctx.stroke(paths.grid)
  ctx.lineJoin = 'round'
  const recordsLayer = sample && !profile && (records() || war())
  for (let [p, path] of paths) {
    const level = bucket(p)
    ctx.fillStyle = tone[level]
    ctx.fill(path)
    const listedPlace = recordsLayer && level === 4
    ctx.lineWidth = listedPlace ? 1.65 : w >= 400 ? 0.75 : 0.52
    ctx.strokeStyle = listedPlace ? '#0a2b3c' : sample ? '#124c59' : '#163a42'
    ctx.stroke(path)
  }
  const light = ctx.createRadialGradient(w * 0.29, w * 0.18, r * 0.05, w / 2, w / 2, r)
  if (sample) {
    light.addColorStop(0, '#fffada22')
    light.addColorStop(0.54, '#ffffff00')
    light.addColorStop(0.78, '#0a1e3525')
    light.addColorStop(0.93, '#061b3975')
    light.addColorStop(0.987, '#2082aa60')
    light.addColorStop(1, '#66c9ffcc')
  } else {
    light.addColorStop(0, '#ffffff0d')
    light.addColorStop(0.79, '#051d2505')
    light.addColorStop(1, '#031d2b50')
  }
  ctx.fillStyle = light
  ctx.fillRect(0, 0, w, w)
  if (!profile && (onRoutes() || tradeMap())) {
    ctx.save()
    if (sample) {
      ctx.shadowColor = '#071d2c'
      ctx.shadowBlur = 1.5 * d
    }
    overlay()
    // The last projected line is the passage itself. Keep its dark casing
    // against land and a light core where it crosses the deep blue ocean.
    if (sample && onRoutes() && passage) {
      ctx.strokeStyle = '#fff9df'
      ctx.lineWidth = 2.5
      ctx.stroke()
    }
    ctx.restore()
  }
  const pins = $('#studyRound') ? [] : landing ? globePair() : [a, b].filter(Boolean)
  for (const p of [...pins, hover]) {
    if (!p) continue
    const path = paths.find((x) => x[0] === p)[1]
    const color = landing ? ['#ffcf74', '#a2e9f9'][pins.indexOf(p)] : p === b ? '#ffcd55' : '#fff'
    ctx.strokeStyle = '#0a2b3c'
    ctx.lineWidth = w >= 400 ? 4 : 2.8
    ctx.stroke(path)
    ctx.lineWidth = w >= 400 ? 2.3 : 1.55
    ctx.strokeStyle = color || '#fff'
    ctx.stroke(path)
    if (p === hover) {
      ctx.fillStyle = '#ffffff45'
      ctx.fill(path)
    } else if (!sample) {
      const pt = globeCenter(p)
      if (d3.geoDistance(pt, [lon, lat]) < 1.56) {
        const [x, y] = proj(pt)
        globePin(x, y, 4.5, '#123937')
        globePin(x, y, 3.8, color)
      }
    }
  }
  ctx.restore()
  if (sample) {
    const rim = ctx.createLinearGradient(w * 0.17, 0, w * 0.7, w)
    rim.addColorStop(0, '#ecffff')
    rim.addColorStop(0.4, '#78ddffae')
    rim.addColorStop(1, '#449cc77a')
    ctx.beginPath()
    ctx.arc(w / 2, w / 2, r, 0, Math.PI * 2)
    ctx.strokeStyle = rim
    ctx.lineWidth = w >= 400 ? 2 : 1.25
    ctx.stroke()
    placeGlobeLabels(pins, w, r)
  }
  $('#minus').disabled = globePosition().zoom <= 1
  $('#plus').disabled = globePosition().zoom >= 6
}
// Keep the destination in navigation state, never a partial animation frame.
const globeMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
let globeFlight = null,
  firstGlobeView = true
function globePosition() {
  return globeFlight?.target || { lon, lat, zoom }
}
function stopGlobeFlight() {
  if (!globeFlight) return
  cancelAnimationFrame(globeFlight.frame)
  globeFlight = null
}
function interruptGlobe() {
  if (globeFlight) invalidate()
}
function settleGlobe() {
  if (!globeFlight) return
  ;({ lon, lat, zoom } = globeFlight.target)
  invalidate()
}
function refreshGlobe() {
  hover = null
  tip.hidden = true
  draw()
}
// Manual classroom and challenge views also assign lon/lat directly.
function invalidate() {
  stopGlobeFlight()
  refreshGlobe()
}
function moveGlobe(x, y, k) {
  // Explicit navigation supersedes the captured gesture, even without animation.
  drag = null
  pendingTap = null
  stopGlobeFlight()
  const opening = firstGlobeView && landing
  firstGlobeView = false
  const duration = opening ? 1250 : 550
  if (opening) {
    lon = x - 30
    lat = y - 14
    zoom = k
  }
  const start = window.performance.now(),
    from = [lon, lat, zoom],
    // Never spin the long way around when crossing the date line.
    delta = ((((x - lon) % 360) + 540) % 360) - 180
  if (
    !sample ||
    globeMotion.matches ||
    document.hidden ||
    !globe.clientWidth ||
    (!delta && y === lat && k === zoom)
  ) {
    lon = x
    lat = y
    zoom = k
    refreshGlobe()
    return
  }
  function step(now) {
    const t = clamp((now - start) / duration, 0, 1)
    if (t === 1 || document.hidden || globeMotion.matches || !globe.clientWidth)
      return settleGlobe()
    const ease = 1 - (1 - t) ** 3
    lon = from[0] + delta * ease
    lat = from[1] + (y - from[1]) * ease
    zoom = from[2] + (k - from[2]) * ease
    draw()
    globeFlight.frame = requestAnimationFrame(step)
  }
  globeFlight = { target: { lon: x, lat: y, zoom: k }, frame: requestAnimationFrame(step) }
  refreshGlobe()
}
globeMotion.addEventListener('change', settleGlobe)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) settleGlobe()
})
// Only the question owns the answer. A reveal is a camera cue, never a
// saved zoom or a new history entry. Retain the reader's magnification.
function revealPlace(id, start = [lon, lat], scale = globePosition().zoom) {
  const place = byID.get(id)
  if (!landing || !place || !globePair().includes(place)) return
  $('#discover').dataset.winner = id
  const end = globeCenter(place),
    distance = d3.geoDistance(start, end)
  // Bring the winner back inside the lens even after a manual spin or zoom.
  const fraction = distance ? Math.max(0.29, 1 - Math.asin(0.65 / scale) / distance) : 0
  moveGlobe(...d3.geoInterpolate(start, end)(fraction), scale)
}
function home() {
  let pt = a ? globeCenter(a) : [55, 27]
  let scale = a ? (b ? 1.3 : 1.55) : 1
  if (landing || (sample && b)) {
    const [left, right] = (landing ? globePair() : [a, b]).map(globeCenter)
    pt = d3.geoInterpolate(left, right)(0.5)
    scale = Math.max(1, Math.min(scale, 0.8 / Math.sin(d3.geoDistance(left, right) / 2)))
  }
  const winner = landing && $('#discover').dataset.winner
  if (winner && globePair().some((p) => p.id === winner)) return revealPlace(winner, pt, scale)
  moveGlobe(...pt, scale)
}
function hit(e) {
  let rect = globe.getBoundingClientRect(),
    x = e.clientX - rect.left,
    y = e.clientY - rect.top,
    w = rect.width
  if (Math.hypot(x - w / 2, y - w / 2) > w * 0.487) return null
  return (
    paths.find(([, path]) =>
      ctx.isPointInPath(path, (x * globe.width) / w, (y * globe.width) / w),
    )?.[0] || null
  )
}
function clearTip() {
  if (!hover) return
  hover = null
  tip.hidden = true
  draw()
}
globe.onpointerdown = (e) => {
  if (drag || !e.isPrimary || e.button !== 0) return
  interruptGlobe()
  pendingTap = null
  globe.setPointerCapture(e.pointerId)
  clearTip()
  drag = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, lon, lat, moved: false }
}
globe.onpointermove = (e) => {
  if (!e.isPrimary) return
  if (drag) {
    if (e.pointerId !== drag.pointerId) return
    let dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    let k = 135 / zoom / globe.clientWidth
    lon = (drag.lon - dx * k) % 360
    lat = clamp(drag.lat + dy * k, -89, 89)
    if (!raf) raf = requestAnimationFrame(draw)
    return
  }
  if (e.pointerType === 'touch' || globeFlight) return
  let p = hit(e)
  if (p === hover) return
  hover = p
  tip.hidden = !p
  if (p)
    tip.textContent =
      name(p) +
      ' · ' +
      (profile
        ? 'Profile'
        : m.id === 'oil'
          ? show(p) + (p.v && mode === 'output' ? ' b/d' : '')
          : cell(p))
  draw()
}
globe.onpointerleave = clearTip
globe.onpointercancel = globe.onlostpointercapture = (e) => {
  if (e.pointerId !== drag?.pointerId) return
  drag = null
  draw()
}
globe.onpointerup = (e) => {
  if (e.pointerId !== drag?.pointerId) return
  let tap = !drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6
  drag = null
  draw()
  pendingTap = tap && hit(e)
}
globe.onclick = () => {
  const p = pendingTap
  pendingTap = null
  if (p) choose(p, 'globe')
}
function scaleBy(f) {
  moveGlobe(lon, lat, clamp(globePosition().zoom * f, 1, 6))
}
$('#reset').onclick = home
$('#plus').onclick = () => scaleBy(1.5)
$('#minus').onclick = () => scaleBy(1 / 1.5)
globe.onkeydown = (e) => {
  const action = {
    ArrowRight: () => (lon += 12 / zoom),
    ArrowLeft: () => (lon -= 12 / zoom),
    ArrowUp: () => (lat = clamp(lat + 10 / zoom, -89, 89)),
    ArrowDown: () => (lat = clamp(lat - 10 / zoom, -89, 89)),
    '+': () => scaleBy(1.5),
    '=': () => scaleBy(1.5),
    '-': () => scaleBy(1 / 1.5),
    Home: locate,
    Enter: () => $('#find').click(),
  }[e.key]
  if (action) {
    e.preventDefault()
    if (drag && e.key !== 'Enter') return
    action()
    if (e.key.startsWith('Arrow')) invalidate()
  }
}
paint = refreshGlobe
const globeResize = new ResizeObserver(refreshGlobe)
globeResize.observe(globe)
globeResize.observe(globe.parentElement)
document.fonts.ready.then(refreshGlobe)
