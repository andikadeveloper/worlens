import { isIndonesian } from './locale.ts'

import type { Place, OilPlace, Series } from './reader-types.ts'
import type { AtlasPlace } from './atlas-types.ts'
import type { TopicView } from './routes.ts'

type Topo = typeof import('topojson-client')
type Feature = typeof import('topojson-client').feature<Attributes>
type Attributes = Place & { long: string; two: string }
export type Geography = Parameters<Topo['feature']>[0] & {
  objects: { countries: Extract<Parameters<Feature>[1], { type: 'GeometryCollection' }> }
}

function oilObservation(series: Series, yearIndex: number): number {
  if (series === undefined) throw new TypeError('Missing oil series')
  if (!Number.isInteger(yearIndex) || yearIndex < 0 || yearIndex >= series.length)
    throw new RangeError(`Invalid oil year index: ${yearIndex}`)
  const observation = series[yearIndex]
  if (!Number.isFinite(observation))
    throw new TypeError(`Invalid oil observation at index ${yearIndex}`)
  return observation
}

export function oilValue(place: OilPlace, yearIndex: number): number
export function oilValue(place: Place, yearIndex: number): number | undefined
export function oilValue(place: Place, yearIndex: number) {
  return place.v === undefined ? undefined : oilObservation(place.v, yearIndex)
}

// Static controls and the calculator's labelled inputs are supplied by their templates.
function $(q: '#tank' | '#eff' | '#km'): HTMLInputElement & { parentElement: HTMLLabelElement }
function $(q: '#modal'): HTMLDialogElement
function $(q: '#globe' | '#classArt' | '#tradeGlobe' | '#cardArt'): HTMLCanvasElement
function $(q: '#classDownload' | '#downloadCard'): HTMLAnchorElement
function $(q: '#classCode' | '#classUrl' | '#tradeUrl'): HTMLTextAreaElement
function $(
  q:
    | '#plus'
    | '#minus'
    | '#timePrev'
    | '#timeNext'
    | '#eraPrev'
    | '#eraNext'
    | '#eraPlay'
    | '#shareTrade',
): HTMLButtonElement
function $(
  q:
    | '#begin'
    | '#end'
    | '#timeAnchor'
    | '#eraMeasure'
    | '#eraFollow'
    | '#eraJump'
    | '#classTopic'
    | '#classYear'
    | '#classPlace'
    | '#classPeer'
    | '#tradeProduct'
    | '#tradePlace'
    | '#tradeSide'
    | '#tradePeer'
    | '#netProduct'
    | '#netBuyer'
    | `#netSeller${number}`,
): HTMLSelectElement
function $(
  q:
    | '#query'
    | '#days'
    | '#divert'
    | '#loss'
    | '#cover'
    | '#distance'
    | '#speed'
    | '#populationChange'
    | '#timeScrub'
    | '#eraScrub'
    | '#storyShare'
    | '#classInput'
    | '#tradeCut'
    | `#netCut${number}`,
): HTMLInputElement
function $(q: '#assumption' | '#tradeReplace'): HTMLInputElement | null
function $(
  q:
    | '#studyRound'
    | '#chooseStamp'
    | '#passport'
    | 'link[rel=canonical]'
    | '#timeOpen'
    | '#timePlay'
    | '#timePanel'
    | '#continueTrip'
    | '#background'
    | '#studySupplier',
): HTMLElement | null
function $(q: string): HTMLElement
function $(q: string) {
  return document.querySelector<HTMLElement>(q)
}

interface CoreData<Topic, Passage> {
  topojson: Topo
  topology: Geography
  world: readonly number[]
  profiles: Readonly<Record<string, { label?: string }>>
  catalog: Readonly<Record<string, Topic>>
  routes: readonly Passage[]
  sample: boolean
}

export function createCore<Topic, Passage>(
  { topojson, topology, world, profiles, catalog, routes, sample }: CoreData<Topic, Passage>,
  late: { atlasApi: { render(): void } },
) {
  const esc = (s: unknown) =>
      String(s)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;'),
    places: AtlasPlace[] = topojson
      .feature<Attributes>(topology, topology.objects.countries)
      .features.map((f) => ({ ...f.properties, f })),
    byID = new Map(places.map((p) => [p.id, p])),
    names: Record<string, string> = {
      USA: 'United States',
      GBR: 'United Kingdom',
      ARE: 'United Arab Emirates',
    },
    name = (p: Place) => names[p.id] || profiles[p.n]?.label || p.n,
    amount = (v: number | undefined) =>
      v == null
        ? 'No data'
        : v > 0 && v < 0.001
          ? '<1'
          : Math.round(v * 1000).toLocaleString(isIndonesian() ? 'id-ID' : 'en-US'),
    fixed = (v: number, n = 1) => (isIndonesian() ? v.toFixed(n).replace('.', ',') : v.toFixed(n)),
    percent = (v: number, n = 2) =>
      v > 0 && v < 10 ** -n ? '<' + fixed(10 ** -n, n) + '%' : fixed(v, n) + '%',
    tone = sample
      ? ['#889da8', '#fcb154', '#1c7581', '#2caba1', '#6adbb6', '#c4f6b8']
      : ['#8c979e', '#486e6d', '#abd5b9', '#f0d998', '#ee9c4d', '#d5532e']
  let m = catalog.oil,
    period = '2025',
    profile = false,
    shading: ((p: AtlasPlace) => number) | null = null,
    passage: Passage | null | undefined = routes[0],
    flowDir: NonNullable<TopicView['direction']> = 'buyers'
  let year = 5,
    mode: TopicView['mode'] = 'output',
    a: AtlasPlace | null = null,
    b: AtlasPlace | null = null,
    producers: OilPlace[] = [],
    rank = new Map<string, number>(),
    paint = () => {}
  const read = () => {},
    changeYear = (i: number) => {
      year = i
      late.atlasApi.render()
    }
  function value(p: OilPlace, i?: number): number
  function value(p: Place, i?: number): number | undefined
  function value(p: Place, i = year) {
    return oilValue(p, i)
  }
  function share(p: OilPlace, i = year) {
    const output = oilObservation(p.v, i)
    const total = oilObservation(world, i)
    if (total <= 0) throw new RangeError(`World oil total must be positive at index ${i}`)
    return (output * 100) / total
  }
  const show = (p: Place, i = year) =>
      !p.v ? 'No data' : mode === 'share' ? percent(share(p, i)) : amount(value(p, i)),
    unit = () => (mode === 'share' ? 'World share' : 'Barrels/day'),
    limits = () => (mode === 'share' ? [0.1, 1, 5] : [100, 1000, 5000]),
    bucket = (p: AtlasPlace) =>
      shading
        ? shading(p)
        : !p.v
          ? 0
          : !value(p)
            ? 1
            : 2 + limits().filter((n) => (mode === 'share' ? share(p) : value(p)) >= n).length
  $('#years').innerHTML = world
    .map((v, i) => `<button id="year${2020 + i}" data-year="${i}">${2020 + i}</button>`)
    .join('')
  $('#years').onclick = (e) => {
    if (e.target instanceof window.HTMLElement && e.target.dataset.year)
      changeYear(+e.target.dataset.year)
  }
  function oilRender() {
    const y = 2020 + year,
      total = oilObservation(world, year)
    producers = places
      .filter((p): p is typeof p & OilPlace => p.v !== undefined && value(p) > 0)
      .sort((a, b) => value(b) - value(a) || name(a).localeCompare(name(b)))
    rank = new Map(
      producers.map((p) => [p.id, producers.findIndex((q) => value(q) === value(p)) + 1]),
    )
    $('#when').textContent = String(y)
    for (const btn of document.querySelectorAll<HTMLElement>('#years [data-year]'))
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.year) === year))
    if (sample) $('#legend').classList.remove('warKey')
    $('#legend').innerHTML =
      `<b>${mode === 'share' ? 'Share of world output (%)' : 'Million barrels per day'} · ${y}</b>` +
      ['No data', 'Zero', '&lt;0.1', '0.1–&lt;1', '1–&lt;5', '5+']
        .map((l, i) => `<span><i style="--tone:${tone[i]}"></i>${l}</span>`)
        .reverse()
        .join('')
    $('#stats').innerHTML = [
      [fixed(total / 1000, 2) + (isIndonesian() ? ' jt' : 'M'), 'barrels per day'],
      [producers.length, 'producers'],
      [
        percent(
          producers.slice(0, 3).reduce((s, p) => s + share(p), 0),
          1,
        ),
        'top 3 share',
      ],
    ]
      .map(
        ([n, l], i) =>
          `<div><button class="statlink" aria-haspopup="dialog" data-place="WORLD" data-explain="${['volume', 'count', 'leaders'][i]}"><strong>${n}</strong>${l}</button></div>`,
      )
      .join('')
    paint()
    read()
  }

  return {
    $,
    esc,
    places,
    byID,
    names,
    name,
    amount,
    fixed,
    percent,
    tone,
    get m() {
      return m
    },
    set m(next) {
      m = next
    },
    get period() {
      return period
    },
    set period(next) {
      period = next
    },
    get profile() {
      return profile
    },
    set profile(next) {
      profile = next
    },
    get shading() {
      return shading
    },
    set shading(next) {
      shading = next
    },
    get passage() {
      return passage
    },
    set passage(next) {
      passage = next
    },
    get flowDir() {
      return flowDir
    },
    set flowDir(next) {
      flowDir = next
    },
    get year() {
      return year
    },
    set year(next) {
      year = next
    },
    get mode() {
      return mode
    },
    set mode(next) {
      mode = next
    },
    get a() {
      return a
    },
    set a(next) {
      a = next
    },
    get b() {
      return b
    },
    set b(next) {
      b = next
    },
    get producers() {
      return producers
    },
    get rank() {
      return rank
    },
    get paint() {
      return paint
    },
    set paint(next) {
      paint = next
    },
    value,
    share,
    show,
    unit,
    bucket,
    oilRender,
  }
}
