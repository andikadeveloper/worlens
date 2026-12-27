import { say, isIndonesian } from './locale.ts'
import { createMotionRenderer, GlobeDrag, ignoreAtlasKey, planFlight } from './globe-engine.ts'

export function createGlobe({ d3, sample }, { coreApi }, late) {
  const { $, esc, places, byID, name, tone, show, bucket } = coreApi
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
    return late.discoverApi.openingIDs().map((id) => byID.get(id))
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
        color = late.discoverApi.landing ? ['#ffcf74', '#a2e9f9'][i] : i ? '#ffcd55' : '#ffffff',
        winner = late.discoverApi.landing && $('#discover').dataset.winner === p.id,
        title = late.discoverApi.landing ? late.discoverApi.openingName(p.id) : name(p),
        badge = winner ? '✓' : late.discoverApi.landing || pins.length > 1 ? 'AB'[i] : '',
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
        const key = [
          p.id,
          title,
          badge,
          color,
          size,
          width,
          late.discoverApi.landing,
          isIndonesian(),
        ].join('/')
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
            (late.discoverApi.landing
              ? say('Explore', 'Jelajahi')
              : say('Center on', 'Pusatkan pada')) +
              ' ' +
              title,
          )
          button.onpointerdown = interruptGlobe
          button.onclick = () => {
            if (!button.isConnected) return
            if (late.discoverApi.landing && !late.discoverApi.questionIsCurrent())
              return late.discoverApi.refreshQuestion()
            if (late.discoverApi.landing) return choose(p, 'globe')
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
  // D3 still clips the horizon and draws every resting hit map.
  const renderMotion = createMotionRenderer()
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
      const view = { lon, lat, half: w / 2, scale: r * zoom }
      const collect = (f, animate = false) => {
        const path = new Path2D()
        const clip = (geometry) => d3.geoPath(proj, path)(geometry)
        if (animate) renderMotion(f, view, path, clip)
        else clip(f)
        return path
      }
      paths = places.map((p) => [p, collect(p.f, moving)])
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
    const recordsLayer =
      sample && !coreApi.profile && (late.exploreApi.records() || late.exploreApi.war())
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
    if (!coreApi.profile && (late.exploreApi.onRoutes() || late.exploreApi.tradeMap())) {
      ctx.save()
      if (sample) {
        ctx.shadowColor = '#071d2c'
        ctx.shadowBlur = 1.5 * d
      }
      late.exploreApi.overlay()
      // The last projected line is the passage itself. Keep its dark casing
      // against land and a light core where it crosses the deep blue ocean.
      if (sample && late.exploreApi.onRoutes() && coreApi.passage) {
        ctx.strokeStyle = '#fff9df'
        ctx.lineWidth = 2.5
        ctx.stroke()
      }
      ctx.restore()
    }
    const pins = $('#studyRound')
      ? []
      : late.discoverApi.landing
        ? globePair()
        : [coreApi.a, coreApi.b].filter(Boolean)
    for (const p of [...pins, hover]) {
      if (!p) continue
      const path = paths.find((x) => x[0] === p)[1]
      const color = late.discoverApi.landing
        ? ['#ffcf74', '#a2e9f9'][pins.indexOf(p)]
        : p === coreApi.b
          ? '#ffcd55'
          : '#fff'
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
  function cancelFlightFrame() {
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
    cancelFlightFrame()
    refreshGlobe()
  }
  // Leaving the map or choosing a new view supersedes input even without a flight.
  function stopGlobeFlight() {
    cancelFlightFrame()
    const owner = drag
    drag = null
    pendingTap = null
    if (owner && globe.hasPointerCapture(owner.pointerId))
      globe.releasePointerCapture(owner.pointerId)
  }
  function moveGlobe(x, y, k) {
    stopGlobeFlight()
    const opening = firstGlobeView && late.discoverApi.landing
    firstGlobeView = false
    const target = { lon: x, lat: y, zoom: k }
    const flight = planFlight({ lon, lat, zoom }, target, opening)
    ;({ lon, lat, zoom } = flight.from)
    const start = window.performance.now()
    if (
      !sample ||
      globeMotion.matches ||
      document.hidden ||
      !globe.clientWidth ||
      flight.stationary
    ) {
      ;({ lon, lat, zoom } = target)
      refreshGlobe()
      return
    }
    function step(now) {
      const elapsed = now - start
      if (
        elapsed >= flight.duration ||
        document.hidden ||
        globeMotion.matches ||
        !globe.clientWidth
      )
        return settleGlobe()
      ;({ lon, lat, zoom } = flight.positionAt(elapsed))
      draw()
      globeFlight.frame = requestAnimationFrame(step)
    }
    globeFlight = { target, frame: requestAnimationFrame(step) }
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
    if (!late.discoverApi.landing || !place || !globePair().includes(place)) return
    $('#discover').dataset.winner = id
    const end = globeCenter(place),
      distance = d3.geoDistance(start, end)
    // Bring the winner back inside the lens even after a manual spin or zoom.
    const fraction = distance ? Math.max(0.29, 1 - Math.asin(0.65 / scale) / distance) : 0
    moveGlobe(...d3.geoInterpolate(start, end)(fraction), scale)
  }
  function home() {
    let pt = coreApi.a ? globeCenter(coreApi.a) : [55, 27]
    let scale = coreApi.a ? (coreApi.b ? 1.3 : 1.55) : 1
    if (late.discoverApi.landing || (sample && coreApi.b)) {
      const [left, right] = (late.discoverApi.landing ? globePair() : [coreApi.a, coreApi.b]).map(
        globeCenter,
      )
      pt = d3.geoInterpolate(left, right)(0.5)
      scale = Math.max(1, Math.min(scale, 0.8 / Math.sin(d3.geoDistance(left, right) / 2)))
    }
    const winner = late.discoverApi.landing && $('#discover').dataset.winner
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
    drag = new GlobeDrag(e, lon, lat)
  }
  globe.onpointermove = (e) => {
    if (drag) {
      const position = drag.move(e, zoom, globe)
      if (!position) return
      ;({ lon, lat } = position)
      if (!raf) raf = requestAnimationFrame(draw)
      return
    }
    if (!e.isPrimary || e.pointerType === 'touch' || globeFlight) return
    let p = hit(e)
    if (p === hover) return
    hover = p
    tip.hidden = !p
    if (p)
      tip.textContent =
        name(p) +
        ' · ' +
        (coreApi.profile
          ? 'Profile'
          : coreApi.m.id === 'oil'
            ? show(p) + (p.v && coreApi.mode === 'output' ? ' b/d' : '')
            : late.exploreApi.cell(p))
    draw()
  }
  globe.onpointerleave = clearTip
  globe.onpointercancel = globe.onlostpointercapture = (e) => {
    if (!drag?.owns(e)) return
    drag = null
    draw()
  }
  globe.onpointerup = (e) => {
    if (!drag?.owns(e)) return
    const tap = drag.isTap(e)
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
    if (ignoreAtlasKey(e)) return
    const action = {
      ArrowRight: () => (lon += 12 / zoom),
      ArrowLeft: () => (lon -= 12 / zoom),
      ArrowUp: () => (lat = clamp(lat + 10 / zoom, -89, 89)),
      ArrowDown: () => (lat = clamp(lat - 10 / zoom, -89, 89)),
      '+': () => scaleBy(1.5),
      '=': () => scaleBy(1.5),
      '-': () => scaleBy(1 / 1.5),
      Home: late.atlasApi.locate,
      Enter: () => $('#find').click(),
    }[e.key]
    if (action) {
      e.preventDefault()
      if (drag && e.key !== 'Enter') return
      action()
      if (e.key.startsWith('Arrow')) invalidate()
    }
  }
  coreApi.paint = refreshGlobe
  const globeResize = new ResizeObserver(refreshGlobe)
  globeResize.observe(globe)
  globeResize.observe(globe.parentElement)
  document.fonts.ready.then(refreshGlobe)

  return {
    ctx,
    proj,
    get drag() {
      return drag
    },
    get zoom() {
      return zoom
    },
    set zoom(next) {
      zoom = next
    },
    get lon() {
      return lon
    },
    set lon(next) {
      lon = next
    },
    get lat() {
      return lat
    },
    set lat(next) {
      lat = next
    },
    get choose() {
      return choose
    },
    set choose(next) {
      choose = next
    },
    globePosition,
    stopGlobeFlight,
    invalidate,
    moveGlobe,
    revealPlace,
    home,
  }
}
