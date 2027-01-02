import type { AtlasDependencies, AtlasSnapshot } from './atlas-types.ts'
import { say } from './locale.ts'
import {
  dossiers,
  layers,
  lessons,
  type Dossier,
  type Layer,
  type LayerView,
  type WorldOverlay,
} from './strategic-data.ts'

interface Options
  extends Pick<AtlasSnapshot, 'routes' | 'd3'>, Pick<AtlasDependencies, 'globeApi'> {
  reader: HTMLElement
  required(selector: string): HTMLElement
  icon(path: string): string
  esc(text: string): string
  render(): void
  save(id: string): void
}

export function createStrategic({
  routes,
  d3,
  globeApi,
  reader,
  required,
  icon,
  esc,
  render,
  save,
}: Options) {
  const text = (pair: readonly [string, string]) => esc(say(...pair))
  const all = dossiers(routes)
  const keys = Object.keys(layers) as Layer[]
  const trigger = document.createElement('button')
  trigger.id = 'worldLayers'
  const panel = document.createElement('section')
  panel.id = 'worldPanel'
  const key = document.createElement('p')
  key.id = 'worldKey'
  key.setAttribute('role', 'status')
  const serial = (item: Dossier) => all.indexOf(item) + 1
  let view: LayerView | undefined
  const visible = () => all.filter((i) => view?.enabled.includes(i.layer))
  const current = () => visible().find((i) => i.id === view?.selected)
  const pins: { x: number; y: number; item: Dossier }[] = []
  const overlay: WorldOverlay = {
    draw(ctx, proj, w, center) {
      pins.length = 0
      const selected = current()
      ctx.save()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = 'bold 14px "DM Sans", sans-serif'
      const entries = visible()
      const trace = d3.geoPath(proj, ctx)
      for (const item of entries) {
        if (!item.path) continue
        ctx.beginPath()
        trace({ type: 'LineString', coordinates: item.path })
        ctx.lineWidth = 6
        ctx.strokeStyle = '#071d2c'
        ctx.stroke()
        if (item.layer === 'trade') ctx.setLineDash([9, 4])
        ctx.lineWidth = 3
        ctx.strokeStyle = layers[item.layer].color
        ctx.stroke()
        ctx.setLineDash([])
      }

      // On crowded views keep the chosen marker readable. The list always includes every entry.
      for (const item of entries.sort((a, b) => Number(b === selected) - Number(a === selected))) {
        const pt = proj(item.point)
        if (!pt || d3.geoDistance(item.point, center) >= Math.PI / 2) continue
        const [x, anchor] = pt
        const y = anchor - (item.layer === 'pipes' ? 33 : 0)
        if (Math.hypot(x - w / 2, anchor - w / 2) > w * 0.487) continue
        if (
          Math.hypot(x - w / 2, y - w / 2) > w * 0.487 - 22 ||
          pins.some((p) => Math.hypot(p.x - x, p.y - y) < 44)
        )
          continue
        pins.push({ x, y, item })
        if (y !== anchor) {
          ctx.beginPath()
          ctx.moveTo(x, anchor)
          ctx.lineTo(x, y)
          ctx.strokeStyle = layers[item.layer].color
          ctx.lineWidth = 2
          ctx.stroke()
        }
        const active = item === selected
        ctx.beginPath()
        ctx.arc(x, y, active ? 15 : 12, 0, Math.PI * 2)
        ctx.fillStyle = layers[item.layer].color
        ctx.fill()
        ctx.lineWidth = 3
        ctx.strokeStyle = '#071d2c'
        ctx.stroke()
        if (active) {
          ctx.beginPath()
          ctx.arc(x, y, 20, 0, Math.PI * 2)
          ctx.strokeStyle = '#fff'
          ctx.lineWidth = 2
          ctx.stroke()
        }
        ctx.fillStyle = '#071d2c'
        ctx.fillText(String(serial(item)), x, y + 1)
      }
      ctx.restore()
    },
    hit(x, y) {
      const pin = pins.find((p) => Math.hypot(x - p.x, y - p.y) <= 22)
      return pin ? () => select(pin.item) : null
    },
  }
  function center() {
    const item = current()
    // A common view keeps the Suez and Cape alternatives side by side.
    if (item?.layer === 'trade') globeApi.moveGlobe(25, -2, item.zoom)
    else if (item) globeApi.moveGlobe(...item.point, item.zoom)
    else globeApi.home()
  }
  function close() {
    view = undefined
    render()
    globeApi.home()
    trigger.focus({ preventScroll: true })
    window.scrollTo(0, 0)
    save(trigger.id)
  }
  trigger.onclick = () => {
    if (view) return close()
    view = { enabled: ['straits'], selected: all[0].id }
    render()
    center()
    required('#layer-straits').focus({ preventScroll: true })
    window.scrollTo(0, 0)
    save('layer-straits')
  }
  function select(item: Dossier) {
    if (!view) return
    view.selected = item.id
    update()
    center()
    required('#worldDossier').focus({ preventScroll: true })
    required('#worldDossier').scrollIntoView({ block: 'nearest' })
    save('worldDossier')
  }
  function toggle(layer: Layer) {
    if (!view) return
    const remove = view.enabled.includes(layer)
    view.enabled = remove ? view.enabled.filter((k) => k !== layer) : [layer, ...view.enabled]
    const item = remove ? (current() ?? visible()[0]) : all.find((i) => i.layer === layer)
    view.selected = item?.id ?? ''
    update()
    center()
    required('#layer-' + layer).focus({ preventScroll: true })
    save('layer-' + layer)
  }
  function dossier(item: Dossier) {
    return `<article id="worldDossier" tabindex="-1" aria-labelledby="worldName" style="--pin:${layers[item.layer].color}">
 <small>${text(layers[item.layer].label)} · ${item.period}</small>
 <h3 id="worldName"><b>${serial(item)}</b>${text(item.title)}</h3>
 <p>${text(item.body)}</p><p>${text(item.question)}</p>
 <a id="worldSource" target="_blank" rel="noopener noreferrer" href="${esc(item.source.url)}">${say('Source', 'Sumber')}: ${esc(item.source.name)} ↗</a>
 <div><a id="worldDetail" href="${esc(item.href)}">${text(item.detail)} →</a>
 <a id="worldLesson" href="#lesson=foundations.${item.lesson}">${say('Lesson', 'Pelajaran')}: ${text(lessons[item.lesson])} →</a></div>
 </article>`
  }
  function update() {
    if (!view) return
    const item = current()
    const note = say(
      'Historical examples · Not live. Illustrations, not exact routes.',
      'Contoh historis · Bukan data terkini. Ilustrasi, bukan rute persis.',
    )
    key.innerHTML =
      (item
        ? `<strong style="color:${layers[item.layer].color}">${serial(item)} · ${text(item.title)} · ${item.period}</strong>`
        : '') + note
    panel.innerHTML = `<h2>${say('Choose layers', 'Pilih lapisan')}</h2>
 <div class="worldSwitches">${keys.map((k) => `<button id="layer-${k}" aria-pressed="${view?.enabled.includes(k)}" style="--pin:${layers[k].color}">${text(layers[k].label)}</button>`).join('')}</div>
 ${item ? `<p>${say('Choose a number on the globe or in the list.', 'Pilih nomor di globe atau di daftar.')}</p>` : ''}
 <div class="worldSites">${visible()
   .map(
     (i) =>
       `<button id="site-${i.id}" aria-current="${item === i}" style="--pin:${layers[i.layer].color}"><b aria-hidden="true">${serial(i)}</b>${text(i.title)}</button>`,
   )
   .join('')}</div>
 ${item ? dossier(item) : say('Turn on a layer to explore.', 'Aktifkan lapisan untuk menjelajah.')}`
    for (const k of keys) required('#layer-' + k).onclick = () => toggle(k)
    for (const i of visible()) required('#site-' + i.id).onclick = () => select(i)
    for (const link of panel.querySelectorAll('a[href^="#"]'))
      link.addEventListener('click', () => save(link.id))
  }
  function prepare(opening: boolean) {
    if (!opening) view = undefined
    trigger.remove()
    key.remove()
    panel.remove()
    globeApi.overlay = view ? overlay : null
  }
  function mount() {
    const label = view ? say('Close layers', 'Tutup lapisan') : say('World layers', 'Lapisan dunia')
    trigger.setAttribute('aria-label', label)
    trigger.setAttribute('aria-expanded', String(!!view))
    trigger.innerHTML =
      icon(view ? 'M6 6l12 12M18 6L6 18' : 'm2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5') +
      (view ? say('Close', 'Tutup') : say('Layers', 'Lapisan'))
    if (!view) {
      required('.left .map').append(trigger)
      return
    }
    required('.left').append(trigger, key)
    const topics = required('#topics')
    topics.innerHTML = say('World layers', 'Lapisan dunia') + icon('M6 9l6 6 6-6')
    topics.setAttribute('aria-label', say('Topics: World layers', 'Topik: Lapisan dunia'))

    reader.prepend(panel)
    update()
  }
  function restore(saved?: LayerView) {
    view = undefined
    if (!Array.isArray(saved?.enabled)) return
    const enabled = keys.filter((k) => saved.enabled.includes(k))
    view = { enabled, selected: saved.selected }
    if (!current()) view.selected = visible()[0]?.id ?? ''
  }
  return {
    get view() {
      return view
    },
    center,
    prepare,
    mount,
    restore,
    close,
  }
}
