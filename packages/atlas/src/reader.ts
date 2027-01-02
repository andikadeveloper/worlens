import type { OilCore, OilData, OilPlace, Place, Series } from './reader-types.ts'
import type { TopicView } from './routes.ts'
import type { Origin } from './atlas-types.ts'

interface ReaderCore extends Omit<OilCore, 'byID'> {
  readonly a: Place | null
  readonly b: Place | null
  $(selector: '#modal'): HTMLDialogElement
  $(selector: '#query'): HTMLInputElement
  $(selector: '#reader' | '#content' | '#licenses'): HTMLElement
  show(p: Place): string
  unit(): string
}
interface ReadingPosition {
  readonly id?: string | null
  readonly opened?: readonly boolean[]
  readonly y?: number
}

export function rankingControls(unit: string, coverage: string, measure = '') {
  return `<div class="split listTop" id="list"><h2>By country</h2><small>${unit}</small></div>
    <div class="searchline">${coverage}${measure}</div>`
}

export function createReader({ world }: OilData, { coreApi }: { coreApi: ReaderCore }) {
  const { $, esc, places, name, amount, percent, value, share, show, unit } = coreApi
  const reader = $('#reader'),
    modal = $('#modal'),
    q = $('#query'),
    content = $('#content'),
    normal = (s: string) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim(),
    alph = (p: Place, t: Place) => name(p).localeCompare(name(t), 'en'),
    pretty = (p: Place) => esc(name(p))
  let filter: TopicView['filter'] = 'positive',
    expanded = false,
    dialogMode = '',
    origin: Origin | null = null,
    screenId = 0
  const listFor = () =>
    filter === 'positive'
      ? coreApi.producers
      : places
          .filter((p) => filter === 'all' || (filter === 'zero' ? value(p) === 0 : !p.v))
          .sort(alph)
  const select = (
      id: string,
      opts: readonly (readonly [string, string])[],
      sel: string | undefined,
      label: string,
    ) =>
      `<select id="${esc(id)}" aria-label="${esc(label)}">${opts.map(([id, text]) => `<option value="${esc(id)}" ${id === sel ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select>`,
    measure = () =>
      select(
        'measure',
        [
          ['output', 'Barrels/day'],
          ['share', 'World share'],
        ],
        coreApi.mode,
        'Map and list measure',
      )
  function row(p: Place, group = 'row') {
    const n = value(p)
    const max = value(coreApi.producers[0])
    return `<button class="row" data-id="${p.id}" id="${group}-${p.id}"><small>${coreApi.rank.get(p.id) ?? '–'}</small><span>${pretty(p)}${n !== undefined && n > 0 ? `<span class="bar"><i style="width:${(100 * n) / max}%"></i></span>` : ''}</span><strong>${esc(show(p))}</strong><em aria-hidden="true">›</em></button>`
  }
  function showList() {
    const l = listFor(),
      sub = expanded ? l : l.slice(0, 8)
    const coverage = select(
      'filter',
      [
        ['positive', `Producers (${coreApi.producers.length})`],
        ['all', 'All places · A–Z'],
        ['zero', `Zero output (${places.filter((p) => value(p) === 0).length})`],
        ['missing', `No data (${places.filter((p) => !p.v).length})`],
      ],
      filter,
      'Coverage filter',
    )
    return `${rankingControls(esc(unit()) + ' · ' + (2020 + coreApi.year), coverage, measure())}<div id="rows">${sub.map((p) => row(p)).join('')}</div>${l.length > 8 ? `<button class="pill full" id="expand" aria-expanded="${expanded}">${expanded ? 'Show top rows ↑' : `Show all ${l.length} ${filter === 'positive' ? 'producers' : 'places'} ↓`}</button>` : ''}`
  }
  function overview() {
    const t = coreApi.producers.slice(0, 3)
    return `<p class="kicker">The global picture &nbsp; / &nbsp; ${2020 + coreApi.year}</p><p class="story">The ${pretty(t[0])}, ${pretty(t[1])} and ${pretty(t[2])} produced <span class="tag">${percent(
      t.reduce((sum, p) => sum + share(p), 0),
      1,
    )}</span> of the world’s crude oil.</p><button class="sug" data-id="IDN" id="story">${coreApi.year ? 'Did Indonesia follow the world trend?' : 'How much oil did Indonesia produce?'} <b>→</b></button>${showList()}<div class="btns view"><button id="save" class="plain">Save view</button><button id="restore" class="plain">Open saved view</button></div><button id="notes" class="plain full">Data, coverage & credits ↗</button>`
  }
  const delta = (arr: Series, i = coreApi.year) =>
      arr[0] > 0 ? 100 * (arr[i] / arr[0] - 1) : null,
    deltaText = (d: number | null) =>
      d == null ? 'No baseline' : d === 0 ? '0%' : (d < 0 ? '−' : '+') + percent(Math.abs(d), 1),
    mark = (p: Place) =>
      coreApi.rank.has(p.id)
        ? `#${coreApi.rank.get(p.id)} of ${coreApi.producers.length} producers`
        : p.v
          ? 'Reported zero'
          : 'No observation'

  function chart(p: OilPlace, peer?: OilPlace | null) {
    const index = !peer,
      curves = index ? [p.v, world] : [p.v, peer.v]
    const titles = [pretty(p), peer ? pretty(peer) : 'World']
    const relative = index && p.v[0] > 0
    const ys = curves.map((h) =>
      h.map((n, i) => (relative ? delta(h, i) : index ? (h === world ? 0 : n) : n)),
    )
    if (index && !relative) {
      ys.pop()
      titles.pop()
    }
    const points = ys.flat().filter((n) => n !== null)
    const lo = Math.min(0, ...points)
    let hi = Math.max(0, ...points)
    if (hi === lo) hi = 1
    const x = (i: number) => 13 + 62 * i,
      y = (n: number | null) => 97 - (((n ?? 0) - lo) / (hi - lo)) * 78
    const key = titles
      .map(
        (title, i) =>
          `<button class="keyBtn" data-place="${i ? peer?.id || 'WORLD' : p.id}" data-chart="${relative ? 'change' : 'volume'}" aria-haspopup="dialog"><i></i>${title} <b>${relative ? esc(deltaText(ys[i][coreApi.year])) : esc(amount(curves[i][coreApi.year]))}</b></button>`,
      )
      .join('')
    const suffix = relative ? 'Change since 2020' : 'Barrels per day'
    const sg = ys
      .map(
        (ns, i) =>
          `<g stroke="${i ? '#a34121' : '#145b4e'}" fill="${i ? '#a34121' : '#145b4e'}"><polyline points="${ns.map((n, j) => `${x(j)},${y(n)}`).join(' ')}" fill="none" stroke-width="2.6" ${i ? 'stroke-dasharray="6 4"' : ''}/>${ns.map((n, j) => `<circle cx="${x(j)}" cy="${y(n)}" r="${j === coreApi.year ? 5 : 3}" stroke="white" stroke-width="1"/>`).join('')}</g>`,
      )
      .reverse()
      .join('')
    return `<div class="section"><div class="split"><h3>${suffix}</h3><span class="badge">${2020 + coreApi.year}</span></div><div class="chartKey">${key}</div><svg class="trend" viewBox="0 0 336 126" role="img" aria-label="${suffix}, 2020 to 2025. All values in annual figures below."><path d="M13 ${y(0)}H323" stroke="#9ab3a7"/><path d="M${x(coreApi.year)} 6V102" stroke="#a0aba1" stroke-dasharray="3 3"/>${sg}${world.map((_, i) => `<text x="${x(i)}" y="119" font-size="11" fill="${coreApi.year === i ? '#145b4e' : '#586763'}" font-weight="${coreApi.year === i ? 700 : 400}" text-anchor="middle">${2020 + i}</text>`).join('')}${world.map((_, i) => `<rect data-point="${i}" x="${i * 56}" y="0" width="56" height="126" fill="transparent" style="cursor:pointer"><title>${i + 2020} · ${pretty(p)}: ${amount(p.v[i])} · ${titles[1] || 'World'}: ${amount(curves[1][i])} barrels/day</title></rect>`).join('')}</svg><p class="subtle">${relative ? 'Each line starts at 0% in 2020.' : index ? 'No percentage change from a zero baseline.' : 'Both lines use the same scale.'} Select a year on the chart.</p><details><summary>Annual figures · barrels per day</summary><table><thead><tr><th>Year</th><th>${pretty(p)}</th><th>${peer ? pretty(peer) : 'World'}</th></tr></thead><tbody>${world.map((_, i) => `<tr class="${coreApi.year === i ? 'on' : ''}"><td>${2020 + i}</td><td>${amount(p.v[i])}</td><td>${amount(curves[1][i])}</td></tr>`).join('')}</tbody></table></details></div>`
  }
  function story(p: Place) {
    if (!p.v)
      return 'There is no matching EIA series for this place in the snapshot. It is not counted as zero.'
    if (!coreApi.year)
      return '2020 is the first year shown. Choose a later year to see what changed.'
    if (!p.v[0])
      return value(p) === 0
        ? 'Output was reported as zero in both 2020 and the selected year.'
        : 'Output rose from zero in 2020. A percentage change can’t be calculated from zero.'
    const phrase = (v: number | null) =>
      v === 0
        ? 'was unchanged'
        : `${Number(v) < 0 ? 'fell' : 'rose'} <strong>${esc(percent(Math.abs(Number(v)), 1))}</strong>`
    return `From 2020 to ${2020 + coreApi.year}, output in ${pretty(p)} ${phrase(delta(p.v))}. World output ${phrase(delta(world))}.`
  }
  // Installed by createCompare before the first render.
  let country: () => string
  function restore(s?: ReadingPosition | null) {
    const id = ++screenId
    reader.querySelectorAll('details').forEach((t, i) => (t.open = !!s?.opened?.[i]))
    const focus = s?.id && document.getElementById(s.id)
    ;(focus || reader).focus({ preventScroll: true })
    scrollTo(0, s?.y || 0)
    requestAnimationFrame(() => {
      if (id === screenId && focus && focus !== reader) {
        // Centering a sticky header action would undo the saved reading position.
        COMMUNITY: if (focus.closest('#streamPaths, #stream-you, #utilities')) return
        const t = focus.getBoundingClientRect()
        if (t.top < 68 || t.bottom > innerHeight) focus.scrollIntoView({ block: 'center' })
      }
    })
  }
  function notes() {
    return `<div class="view"><p class="kicker">Oil production · Dated snapshot</p><p><strong>US Energy Information Administration</strong><br>International Energy Statistics · Annual average daily crude oil production, including lease condensate. This is not total petroleum liquids, consumption, reserves or trade.</p><p>2020–2025 · EIA thousand barrels per day × 1,000. World share uses the EIA world total for the same year. M means million. Ranks use unrounded positive output and ties share rank.</p><p>${2020 + coreApi.year}: ${coreApi.producers.length} producers, ${places.filter((p) => value(p) === 0).length} reported zeros and ${places.filter((p) => !p.v).length} without a matching series across ${places.length} countries and territories. Zero is not the same as missing.</p>${[
      coreApi.a,
      coreApi.b,
    ]
      .filter((p) => !!p)
      .map((p) => `<p><b>${pretty(p)}</b> · ${esc(p.note || 'No series available.')}</p>`)
      .join(
        '',
      )}<p>Snapshot: 25 Dec 2026 UTC. Historical estimates can change. Trends describe observations, not causes.</p><a target="_blank" rel="noopener noreferrer" href="https://www.eia.gov/international/data/world">Explore EIA International data ↗</a><p>Geography: Natural Earth 5.1.2 via @cublya/world-atlas (50m). Outlines are for navigation and do not imply a position on borders. Use search for small islands.</p><details><summary>Map software notices</summary>${$('#licenses').innerHTML}</details></div>`
  }

  return {
    reader,
    modal,
    q,
    content,
    normal,
    alph,
    pretty,
    get filter() {
      return filter
    },
    set filter(next) {
      filter = next
    },
    get expanded() {
      return expanded
    },
    set expanded(next) {
      expanded = next
    },
    get dialogMode() {
      return dialogMode
    },
    set dialogMode(next) {
      dialogMode = next
    },
    get origin() {
      return origin
    },
    set origin(next) {
      origin = next
    },
    select,
    measure,
    row,
    overview,
    delta,
    deltaText,
    mark,
    chart,
    story,
    get country() {
      return country
    },
    set country(next) {
      country = next
    },
    restore,
    notes,
  }
}
