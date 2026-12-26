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
function draw() {
  cancelAnimationFrame(raf)
  raf = 0
  let w = globe.clientWidth
  if (!w) return
  let r = w * 0.487,
    d = Math.max(2, Math.min(devicePixelRatio, 3)),
    s = Math.round(d * w)
  if (globe.width !== s) globe.width = globe.height = s
  ctx.setTransform(s / w, 0, 0, s / w, 0, 0)
  ctx.clearRect(0, 0, w, w)
  const key = [lon, lat, zoom, w].join('/')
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
    paths = places.map((p) => [p, collect(p.f)])
    paths.grid = collect(grid)
  }
  ctx.save()
  ctx.beginPath()
  ctx.arc(w / 2, w / 2, r, 0, Math.PI * 2)
  ctx.clip()
  ctx.fillStyle = sample ? '#e2f0f3' : '#1c414a'
  ctx.fillRect(0, 0, w, w)
  ctx.strokeStyle = sample ? '#648d9455' : '#77929866'
  ctx.lineWidth = 0.48
  ctx.stroke(paths.grid)
  ctx.lineJoin = 'round'
  for (let [p, path] of paths) {
    ctx.fillStyle = tone[bucket(p)]
    ctx.fill(path)
    ctx.lineWidth = 0.55
    ctx.strokeStyle = sample ? '#ffffff' : '#163a42'
    ctx.stroke(path)
  }
  let shadow = ctx.createRadialGradient(w * 0.38, w * 0.27, r * 0.12, w / 2, w / 2, r)
  shadow.addColorStop(0, '#ffffff0d')
  shadow.addColorStop(0.79, '#051d2505')
  shadow.addColorStop(1, sample ? '#103a4730' : '#031d2b50')
  ctx.fillStyle = shadow
  ctx.fillRect(0, 0, w, w)
  if (profile || m.id !== 'oil') overlay()
  for (let p of [b, a, hover]) {
    if (!p) continue
    const path = paths.find((x) => x[0] === p)[1]
    ctx.strokeStyle = '#143738'
    ctx.lineWidth = 3.4
    ctx.stroke(path)
    ctx.lineWidth = 1.8
    ctx.strokeStyle = p === b ? '#ffcd55' : '#fff'
    ctx.stroke(path)
    if (p === hover) {
      ctx.fillStyle = '#ffffff45'
      ctx.fill(path)
    } else {
      const pt = d3.geoCentroid(p.f)
      if (d3.geoDistance(pt, [lon, lat]) < 1.56) {
        let [x, y] = proj(pt)
        ctx.beginPath()
        ctx.arc(x, y, 3.8, 0, Math.PI * 2)
        ctx.fillStyle = p === b ? '#ffcd55' : 'white'
        ctx.fill()
        ctx.strokeStyle = '#123937'
        ctx.lineWidth = 1.4
        ctx.stroke()
      }
    }
  }
  ctx.restore()
  $('#minus').disabled = zoom <= 1
  $('#plus').disabled = zoom >= 6
}
function invalidate() {
  hover = null
  tip.hidden = true
  draw()
}
function home() {
  let pt = a ? d3.geoCentroid(a.f) : [55, 27]
  if (landing) {
    const [left, right] = todaysPair()
      .slice(0, 2)
      .map((id) => d3.geoCentroid(byID.get(id).f))
    pt = d3.geoInterpolate(left, right)(0.5)
  }
  lon = pt[0]
  lat = pt[1]
  zoom = a ? (b ? 1.3 : 1.55) : 1
  invalidate()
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
  if (!e.isPrimary || e.button !== 0) return
  pendingTap = null
  globe.setPointerCapture(e.pointerId)
  clearTip()
  drag = { x: e.clientX, y: e.clientY, lon, lat, moved: false }
}
globe.onpointermove = (e) => {
  if (!e.isPrimary) return
  if (drag) {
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
  if (e.pointerType === 'touch') return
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
globe.onpointercancel = () => {
  drag = null
}
globe.onlostpointercapture = () => {
  drag = null
}
globe.onpointerup = (e) => {
  if (!e.isPrimary || !drag) return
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
  zoom = clamp(zoom * f, 1, 6)
  invalidate()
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
    action()
    invalidate()
  }
}
paint = invalidate
new ResizeObserver(invalidate).observe(globe)
draw()
