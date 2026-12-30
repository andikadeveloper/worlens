import type {
  Citation,
  Direction,
  ExploreData,
  ExploreDeps,
  ExploreLate,
  ExplorePlace,
  ExploreTopic,
  Milestone,
  Trade,
} from './explore-types.ts'
import type { TopicView } from './routes.ts'
import { say, isIndonesian } from './locale.ts'

type Target = Pick<ExplorePlace, 'n'> | null
type Reading = number | null | undefined
type Remembered = Pick<TopicView, 'filter' | 'mode' | 'period'> & { expanded: boolean }

const finite = (x: Reading): x is number => Number.isFinite(x)
const partners = (trade: Trade | null | undefined, direction: string) =>
  direction === 'buyers' || direction === 'suppliers' ? trade?.[direction] : undefined

export function createExplore<P extends ExplorePlace>(
  { d3, profiles, catalog, sample }: ExploreData,
  { coreApi, globeApi, readerApi, explainApi }: ExploreDeps<P>,
  late: ExploreLate,
) {
  const { $, esc, places, tone } = coreApi
  const { ctx, proj } = globeApi
  const { modal, q, content, normal, pretty, select } = readerApi
  const { fmt } = explainApi
  const groups: Readonly<Record<string, string>> = {
    Geopolitics: 'Geopolitics',
    Energy: 'Energy',
    Economy: 'Economy',
    Resources: 'Natural resources',
    Food: 'Food & agriculture',
    People: 'People & society',
    Environment: 'Environment',
    Technology: 'Technology & infrastructure',
    Health: 'Health',
    History: 'History',
  }
  const all = Object.values(catalog),
    byName = new Map(places.map((p) => [p.n, p])),
    oil = () => coreApi.m.id === 'oil',
    records = () => coreApi.m.kind === 'text',
    war = () => coreApi.m.kind === 'conflict',
    onRoutes = () => coreApi.m.id === 'routes',
    tradeMap = () => coreApi.m.id === 'partners',
    data = (p: Target, t = coreApi.m) => (p ? t.rows[p.n] : t.world),
    text = (p: Pick<ExplorePlace, 'n'>, t = coreApi.m) =>
      t.kind === 'text' ? t.rows[p.n] : undefined,
    num = (p: Target, y = coreApi.period, t = coreApi.m) =>
      t.kind === 'text' ? undefined : (p ? t.rows[p.n] : t.world)?.[y],
    has = (p: Target, y = coreApi.period, t = coreApi.m) =>
      t.kind === 'text' ? !!data(p, t) : Number.isFinite(num(p, y, t)),
    shares = () => !!coreApi.m.additive && (num(null) ?? 0) > 0,
    canPair = () =>
      coreApi.m.rankable !== false && !coreApi.profile && !records() && !war() && listed.length > 1,
    shown = (p: Target, y = coreApi.period) => {
      if (coreApi.mode !== 'share' || !p) return num(p, y)
      const total = num(null, y)
      return total !== undefined && total > 0 ? (100 * (num(p, y) ?? NaN)) / total : null
    },
    units = () => (coreApi.mode === 'share' ? '% of world' : coreApi.m.unit)
  const nf = (x: Reading, precision = 3) =>
      !finite(x)
        ? '—'
        : x !== 0 && Math.abs(x) < 10 ** -precision
          ? x.toPrecision(3)
          : fmt(x, precision),
    // Do not add a second multiplier to quantities already expressed in thousands or millions.
    short = (x: Reading, unit = '') =>
      /^(thousand|million) /.test(unit)
        ? nf(x)
        : !finite(x)
          ? '—'
          : Math.abs(x) < 10000
            ? nf(x, 2)
            : x.toLocaleString(isIndonesian() ? 'id-ID' : 'en-US', {
                notation: 'compact',
                maximumFractionDigits: 2,
              }),
    cell = (p: Pick<ExplorePlace, 'n'>) =>
      !has(p)
        ? 'No data'
        : records()
          ? text(p)?.label || 'Read →'
          : short(shown(p), units()) + (units() === '%' || coreApi.mode === 'share' ? '%' : ''),
    join = (a: readonly string[]) => a.join(''),
    link = (u: string | null | undefined, n: string) =>
      typeof u === 'string' && /^https:\/\//.test(u)
        ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)} ↗</a>`
        : esc(n || ''),
    refs = (r: readonly Citation[] | null | undefined) =>
      `<div class="refs">${join((r || []).map((t) => link(t.url, t.label)))}</div>`,
    card = (k: string, t?: string, style = 'pill') =>
      catalog[k]
        ? `<button class="${style}" data-topic="${esc(k)}">${esc(t || catalog[k].title)}</button>`
        : '',
    placeLink = (n: string, id?: string) => {
      const place = byName.get(n)
      return place
        ? `<button class="plain" ${id ? `id="${esc(id)}" ` : ''}data-id="${place.id}">${pretty(place)} →</button>`
        : esc(n)
    },
    eyebrow = (t: string) => `<p class="kicker">${esc(t)}</p>`
  const featured = ['oil', 'wars', 'population', 'gdp', 'nickel'],
    family = [
      [
        'oil',
        'oil-reserves',
        'liquids-use',
        'liquids-supply',
        'oil-exports',
        'oil-imports',
        'routes',
        'oil-price',
        'oil-exposure',
        'gasoline',
      ],
      [
        'wars',
        'state-conflicts',
        'battle-deaths',
        'ukraine-war',
        'unhcr-idps',
        'unhcr-refugees',
        'crises',
        'conflicts',
      ],
      [
        'gdp',
        'gdp-per-capita',
        'gdp-growth',
        'gdp-deflator',
        'manufacturing-share',
        'inflation',
        'government-debt',
        'unemployment',
      ],
      [
        'population',
        'birth-rate',
        'death-rate',
        'international-migrants',
        'life-expectancy',
        'population-growth',
        'population-density',
        'net-migration',
      ],
      ['trade', 'partners', 'imports', 'exports', 'trade-balance'],
      [
        'electricity',
        'electricity-use',
        'renewables',
        'solar',
        'wind',
        'nuclear',
        'electricity-access',
      ],
      ['history', 'borders', 'civilizations', 'independence'],
    ]
  let listed: P[] = [],
    facet = '',
    cut: number[] = []
  const remember: Partial<Record<string, Remembered>> = {}
  const cluster = () =>
    family.find((l) => l.includes(coreApi.m.id)) ||
    [
      ...new Set(
        [
          ...all.filter((t) => coreApi.m.resource && t.resource === coreApi.m.resource),
          ...all
            .filter((t) => t.group === coreApi.m.group && t.id !== coreApi.m.id)
            .sort((a, b) => Object.keys(b.rows).length - Object.keys(a.rows).length),
        ].map((t) => t.id),
      ),
    ].slice(0, 6)
  function related() {
    return `<div class="section">${eyebrow('Explore next')}<div class="btns">${join(
      cluster()
        .filter((k) => k !== coreApi.m.id)
        .map((k) => card(k)),
    )}</div></div>`
  }
  const shortcutLabels: Readonly<Record<string, string>> = {
    population: 'Population',
    oil: 'Oil',
    wars: 'Wars',
    gdp: 'GDP',
    nickel: 'Nickel',
    earthquakes: 'Earthquakes',
    routes: 'Shipping routes',
  }
  function topicShelf() {
    const shortcuts = sample
      ? Object.entries(shortcutLabels).map(([k, label]) => card(k, label))
      : featured.map((k, i) => card(k, ['Oil', 'War & conflict', 'Population', 'GDP', 'Nickel'][i]))
    const directory =
      '<button id="directory" class="sug">Explore country profiles <b>→</b></button>'
    const subjects = Object.entries(groups).filter(([k]) => all.some((t) => t.group === k))
    const heading = (label: string) =>
      sample ? `<h3 class="pickerLabel">${label}</h3>` : eyebrow(label)
    return `${heading(sample ? 'Quick access' : 'Start here')}
  <div class="btns quickTopics" role="group" aria-label="Start here">${join(shortcuts)}</div>
  ${sample ? '' : directory}${heading('Browse by subject')}
  <div class="shelf">${join(subjects.map(([k, t]) => `<button data-group="${esc(k)}">${esc(t)} ${sample ? late.atlasApi.pickerNext : '<span>›</span>'}</button>`))}</div>${sample ? directory : ''}`
  }
  function topicMatches(found: ExploreTopic[]) {
    const count = found.length
    const label = `${groups[facet] || 'Search'} · ${count} ${sample ? say(count === 1 ? 'result' : 'results', 'hasil') : 'results'}`
    const heading = sample
      ? `<h3 class="pickerLabel"${count ? ' role="status"' : ''}>${esc(label)}</h3>`
      : eyebrow(label)
    const hint = facet
      ? 'No topics found here. Choose All subjects to search the whole atlas.'
      : 'No matching topics. Try a shorter search like nickel.'
    const empty = sample
      ? late.atlasApi.pickerEmpty(say('No topics found', 'Topik tidak ditemukan'), hint)
      : `<p role="status">${hint}</p>`
    const list = found.map((t) => {
      const size = Object.keys(t.rows).length
      const scope =
        size === 1
          ? say('1 place across periods', '1 wilayah lintas periode')
          : size
            ? size + ' places across periods'
            : 'reference only'
      return `<button class="pick" data-topic="${esc(t.id)}"><b>${esc(t.title)}</b><small>${esc(t.source)} · ${esc(t.years.at(-1))} · ${scope}</small></button>`
    })
    return `<button id="alltopics" class="plain">← All subjects</button>${heading}${count ? join(list) : empty}`
  }
  function showTopics() {
    const term = normal(q.value)
    const direct = new Set<ExploreTopic>()
    if (sample && term) {
      for (const topic of all) {
        const alias = shortcutLabels[topic.id] || ''
        if (
          [
            topic.id,
            topic.title,
            late.languageApi.idLabel(topic.title),
            alias,
            late.languageApi.idLabel(alias),
          ].some((label) => normal(label) === term) ||
          normal(late.languageApi.idLabel(alias)).startsWith(term + ' ')
        )
          direct.add(topic)
      }
    }
    const found = all
      .filter(
        (t) =>
          (!facet || t.group === facet) &&
          (!term ||
            direct.has(t) ||
            normal(
              [
                t.id.replaceAll('-', ' '),
                t.title,
                late.languageApi.languageTopic(t),
                t.group,
                groups[t.group],
                t.definition,
                t.id.includes('enrollment') ? 'education school' : '',
                t.id.startsWith('air-') ? 'aviation transportation flights' : '',
                t.id.startsWith('rail-') ? 'transportation trains' : '',
                t.id === 'pm25-exposure' ? 'air quality pollution' : '',
                t.id === 'ai-factories' ? 'AI infrastructure' : '',
                t.id === 'military-forces' ? 'military power' : '',
                t.id === 'mpox-outbreaks' ? 'disease outbreaks' : '',
                t.id === 'temperature' ? 'climate change' : '',
                t.id === 'food-insecurity' ? 'food security' : '',
                t.id === 'health-service-access' ? 'healthcare access' : '',
                t.id === 'water-stress' ? 'fresh water' : '',
                t.id === 'currencies' ? 'currency' : '',
                t.id === 'oil-exposure' ? 'oil dependencies' : '',
              ].join(' '),
            ).includes(term)),
      )
      .sort(
        (a, b) => Number(direct.has(b)) - Number(direct.has(a)) || a.title.localeCompare(b.title),
      )
    content.innerHTML = !term && !facet ? topicShelf() : topicMatches(found)
    if (!coreApi.profile)
      content.querySelector(`[data-topic="${coreApi.m.id}"]`)?.setAttribute('aria-current', 'true')
    if (sample) {
      const prompt = facet
        ? say('Search in this subject', 'Cari di kategori ini')
        : say(`Search all ${all.length} topics`, `Cari di ${all.length} topik`)
      q.placeholder = prompt
      q.setAttribute('aria-label', prompt)
      late.atlasApi.refreshPicker()
      if (modal.open) q.focus({ preventScroll: true })
    }
    modal.scrollTop = 0
  }
  function overlay() {
    if (coreApi.profile || (!onRoutes() && !tradeMap())) return
    const drawLine = (coords: [number, number][], color: string, width: number) => {
      ctx.beginPath()
      d3.geoPath(proj, ctx)({ type: 'LineString', coordinates: coords })
      ctx.lineWidth = width
      ctx.strokeStyle = color
      ctx.stroke()
    }
    if (onRoutes()) {
      if (!coreApi.passage) return
      const t: [number, number] = [coreApi.passage.lng, coreApi.passage.lat]
      const roles: ('origins' | 'destinations')[] = ['origins', 'destinations']
      for (const role of roles)
        for (const n of coreApi.passage[role]) {
          const p = byName.get(n)
          if (p) drawLine([t, d3.geoCentroid(p.f)], role === 'origins' ? '#ffcd55' : '#7fe4cf', 1.7)
        }
      drawLine(
        coreApi.passage.path.map(([y, x]) => [x, y]),
        sample ? '#943819' : '#fff',
        4,
      )
    } else if (coreApi.a)
      for (const e of partners(profiles[coreApi.a.n].trade, coreApi.flowDir) || []) {
        const p = byName.get(e.country)
        if (p)
          drawLine([d3.geoCentroid(p.f), d3.geoCentroid(coreApi.a.f)], '#ffcd55', 1 + e.share / 8)
      }
  }
  function mapKey() {
    let labels: string[] = [],
      subtitle = units()
    const values = (
      late.timeApi.timeBase && !coreApi.profile
        ? late.timeApi.timeScale()
        : listed.map((p) => shown(p))
    )
      .filter(finite)
      .sort((a, b) => a - b)
    cut = []
    if (coreApi.profile) {
      coreApi.shading = (p) => (p === coreApi.a ? 3 : 0)
      labels = ['Other places', '', '', 'Selected']
      subtitle = 'Country profile'
    } else if (onRoutes() && !coreApi.passage) {
      subtitle = 'No linked passage'
      coreApi.shading = () => 0
    } else if (onRoutes() && coreApi.passage) {
      subtitle = coreApi.passage.title + ' · illustrative links'
      labels = ['Other', '', 'Destination', 'Origin', 'Coast']
      coreApi.shading = (p) =>
        coreApi.passage?.coasts.includes(p.n)
          ? 4
          : coreApi.passage?.origins.includes(p.n)
            ? 3
            : coreApi.passage?.destinations.includes(p.n)
              ? 2
              : 0
    } else if (tradeMap() && coreApi.a) {
      subtitle = coreApi.flowDir === 'buyers' ? 'Export buyers' : 'Import suppliers'
      labels = ['Other', '', '', 'Linked partner']
      coreApi.shading = (p) =>
        coreApi.a &&
        partners(profiles[coreApi.a.n].trade, coreApi.flowDir)?.some((e) => e.country === p.n)
          ? 3
          : 0
    } else if (coreApi.m.id === 'crises') {
      subtitle = 'Highest assessed severity · not national safety'
      labels = ['Not listed', 'No score', 'Low', 'Medium', 'High', 'Very High']
      coreApi.shading = (p) => {
        const row = text(p)
        return row
          ? Math.max(
              1,
              ...(row.notes || []).map((note) =>
                note.severity ? labels.indexOf(note.severity) : -1,
              ),
            )
          : 0
      }
    } else if (coreApi.m.rankable === false || records() || war()) {
      subtitle = war() ? 'Government-side links · not fighting locations' : 'Cited records'
      labels = ['Not listed', '', '', '', war() ? 'Named in a record' : 'Listed']
      coreApi.shading = (p) => (has(p) ? 4 : 0)
    } else if (!values.length) {
      subtitle = 'No mapped observations for this period'
      coreApi.shading = () => 0
    } else {
      const vs = [...new Set(values.filter((v) => v !== 0))]
      cut = [
        ...new Set(
          [0.25, 0.5, 0.75]
            .map((x) => vs[Math.floor(x * vs.length)])
            .filter((x) => x != null && x > vs[0]),
        ),
      ]
      labels = [
        'No data',
        ...(values.includes(0) ? ['Zero'] : ['']),
        ...(vs.length
          ? [
              cut.length ? 'Below ' + short(cut[0], units()) : 'Reported',
              ...cut.map((x) => '≥ ' + short(x, units())),
            ]
          : []),
      ]
      coreApi.shading = (p) =>
        !has(p) ? 0 : shown(p) === 0 ? 1 : 2 + cut.filter((n) => Number(shown(p)) >= n).length
    }
    if (sample) $('#legend').classList.toggle('warKey', !coreApi.profile && war())
    $('#legend').innerHTML =
      `<b>${esc(subtitle)}${coreApi.profile ? '' : ' · ' + esc(coreApi.period)}</b>` +
      join(
        labels.map((l, i) => (l ? `<span><i style="--tone:${tone[i]}"></i>${esc(l)}</span>` : '')),
      )
  }
  const storyLine = (h: Milestone) =>
    `<article class="entry"><small>${esc(h.period)} · ${esc(h.category)}</small><h3>${esc(h.title)}</h3><p>${esc(h.summary)}</p>${refs(h.sources)}</article>`
  function partnerRows(t: Trade | null | undefined) {
    const directions: Direction[] = ['buyers', 'suppliers']
    return !t
      ? ''
      : join(
          directions.map((key) =>
            t[key]?.length
              ? `<h3>${key === 'buyers' ? 'Export buyers' : 'Import suppliers'}</h3>${join(t[key].map((e) => `<div class="split">${placeLink(e.country)}<span>${esc(e.share)}% · ${esc(e.year)}</span></div>`))}`
              : '',
          ),
        ) + link(t.url, t.source)
  }
  function routesView() {
    if (!coreApi.passage)
      return coreApi.a ? late.factsApi.missing(coreApi.a) : '<p>No passages listed.</p>'
    const links: ('origins' | 'destinations' | 'coasts')[] = ['origins', 'destinations', 'coasts']
    const r = coreApi.passage,
      flow = r.flow.filter(
        (t): t is { period: string; oil: number } => finite(t.oil) && t.oil >= 0,
      ),
      peak = Math.max(...flow.map((t) => t.oil), 0)
    return `<label>Passage ${select(
      'passage',
      late.atlasApi.linkedPassages(coreApi.a).map((t) => [t.id, t.title]),
      r.id,
      'Passage',
    )}</label><p class="story">${esc(r.fact)}</p>${sample && r.id === 'hormuz' ? `<a class="pill" href="#simulation">${say('Oil supply simulation', 'Simulasi pasokan minyak')} →</a>` : ''}${flow.length ? eyebrow('Million barrels / day · all oil') + join(flow.map((t) => `<div class="routebar"><small>${esc(t.period)}</small><span class="bar"><i style="width:${peak ? (t.oil / peak) * 100 : 0}%"></i></span><b>${nf(t.oil)}</b></div>`)) : '<p>No comparable flow series.</p>'}<p>${esc(coreApi.m.definition)}</p><details><summary>Who uses it? What if it closes?</summary>${join(links.map((k) => eyebrow(k) + join(r[k].map((n, i) => placeLink(n, `passage-${r.id}-${k}-${i}`)))))}<p>${esc(r.impact)}</p><p>${esc(r.buffer)}</p>${link(coreApi.m.url, coreApi.m.source)}</details>`
  }
  function contextRows(p: ExplorePlace) {
    const d = text(p),
      c = profiles[p.n]
    if (!d || (onRoutes() && !coreApi.passage)) return late.factsApi.missing(p)
    if (onRoutes())
      return (
        `<p>Selected links for ${pretty(p)}:</p><div class="btns">${join(late.atlasApi.linkedPassages(p).map((r) => `<button class="pill" data-route="${esc(r.id)}">${esc(r.title)}</button>`))}</div>` +
        routesView()
      )
    if (tradeMap())
      return (
        `<p>${esc(coreApi.m.definition)}</p>${select(
          'direction',
          [
            ['buyers', 'Export buyers'],
            ['suppliers', 'Import suppliers'],
          ],
          coreApi.flowDir,
          'Map direction',
        )}` + partnerRows(c.trade)
      )
    if (d.milestones)
      return (
        `<p>${esc(coreApi.m.definition)}</p>` +
        join(d.milestones.map((i) => storyLine(c.history[i])))
      )
    return (
      `<p class="story">${esc(d.text || d.label || coreApi.m.title)}</p>${d.url ? link(d.url, coreApi.m.source) : ''}` +
      join(
        (d.notes || []).map(
          (t) =>
            `<article class="entry"><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p>${link(t.url, t.source)}</article>`,
        ),
      )
    )
  }
  function contextExtras(p: ExplorePlace) {
    const c = profiles[p.n],
      t = c.topics.find((x) => x.id === coreApi.m.resource || x.id === coreApi.m.id)
    return (
      (t && coreApi.period === coreApi.m.years.at(-1)
        ? `<details><summary>${esc(t.title)} · why it matters</summary><p>${esc(t.fact)}</p><p>${esc(t.impact)}</p><p>${esc(t.buffer)}</p>${refs(t.sources)}</details>`
        : '') +
      (c.history.length && !records() && coreApi.m.group !== 'History'
        ? `<details><summary>Historical context · ${pretty(p)}</summary>${join(
            c.history
              .filter((x) => x.featured)
              .slice(-3)
              .map(storyLine),
          )}${card('history', 'Full history →')}</details>`
        : '')
    )
  }
  function identity(p: ExplorePlace) {
    const keys = [
      'capitals',
      'currencies',
      'languages',
      'political-systems',
      'religions',
      'archive-independence',
      'national-holidays',
      'world-heritage',
      'name-origins',
      'historical-land-boundaries',
      'military-forces',
      'voting-rights',
    ]
    const topics = keys.filter((k) => catalog[k] && data(p, catalog[k]))
    if (!topics.length) return ''
    return `<div class="identity">${join(
      topics
        .filter((k) => k === 'currencies' || k === 'capitals')
        .map((k) => {
          const t = catalog[k],
            entry = text(p, t)?.text
          if (entry === undefined) return ''
          return `<button class="keyrow" data-topic="${esc(k)}"><span>${k === 'capitals' ? 'Capital / seat' : 'Currency'}<small>Source snapshot ↗</small></span><b>${esc(k === 'capitals' ? entry.split(' · ')[0] || entry : entry)} ›</b></button>`
        }),
    )}<div class="btns">${join(
      topics
        .filter((k) => !['capitals', 'currencies'].includes(k))
        .slice(0, 5)
        .map((k) => card(k, k === 'archive-independence' ? 'State formation' : undefined)),
    )}</div></div>`
  }
  function profileBody(p: ExplorePlace) {
    const c = profiles[p.n],
      t = c.trade
    const quick = [
      'population',
      'gdp',
      'life-expectancy',
      'gdp-per-capita',
      'electricity-access',
      'internet-use',
      'oil',
      'nickel',
      'rice',
      'partners',
      'history',
    ]
    if (sample) return late.discoverApi.placeOverview(p, quick)
    const sentences = Array.from(
      new Intl.Segmenter('en', { granularity: 'sentence' }).segment(c.profile.insight),
      (s) => s.segment,
    )
    return `<div class="split"><button class="back" id="resume">← ${esc(coreApi.m.title)}</button><button class="plain" id="save">Save view</button></div>${eyebrow('Country profile · ' + c.region)}<h2>${pretty(p)}</h2><p class="intro">${esc(sentences[0])}</p><details><summary>Geography & everyday life</summary><p>${esc(sentences.slice(1).join(''))}</p>${c.cities.length ? `<small>Selected places · ${esc(c.cities.join(' · '))}</small>` : ''}${refs(c.profile.sources)}</details>${identity(p)}<div class="section"><h3>At a glance</h3>${join(
      quick.map((k) => {
        const t = catalog[k]
        if (!t || t.kind === 'text' || !data(p, t)) return ''
        const y = t.years.findLast((y) => has(p, y, t))
        return `<button class="keyrow" data-topic="${esc(k)}" data-period="${esc(y)}"><span>${esc(t.title)}<small>${esc(y)} · ${esc(t.unit)}</small></span><b>${short(num(p, y, t), t.unit)} ›</b></button>`
      }),
    )}<div class="btns">${join(['oil', 'nickel', 'wars', 'partners', 'history'].filter((k) => catalog[k] && data(p, catalog[k]) && !quick.slice(0, 8).includes(k)).map((k) => card(k)))}</div></div>${c.topics.length ? `<details><summary>Why ${pretty(p)} matters</summary>${join(c.topics.map((x) => `<h3>${esc(x.title)}</h3><p>${esc(x.fact)}</p><p>${esc(x.impact)}</p>${refs(x.sources)}`))}</details>` : ''}${t ? `<details><summary>Resources & trade</summary><p>${esc(t.resources.join(', '))}</p>${partnerRows(t)}${card('partners', 'Map connections')}</details>` : ''}<details><summary>Leadership · dated records</summary>${join(c.leaders.map((l) => `<p>${esc(l.roleTitle)} · ${link(l.sourceUrl, l.personName)}<br>Verified ${esc(l.verifiedAt.slice(0, 10))}</p>`)) || 'No verified entries in this snapshot.'}</details><details><summary>History · ${c.history.length} milestones</summary>${join(c.history.map(storyLine))}</details><details><summary>Geography & sources</summary>${refs(c.profile.sources)}${join(c.statistics.indicators.filter((s) => s.value != null).map((s) => `<p>${link(s.sourceUrl, s.label)} · ${esc(s.year)}<br>${esc(s.provider || '')}${link(s.licenseUrl, 'Terms')}</p>`))}</details>${late.atlasApi.footer()}`
  }

  return {
    groups,
    all,
    oil,
    records,
    war,
    onRoutes,
    tradeMap,
    data,
    num,
    has,
    shares,
    canPair,
    shown,
    units,
    nf,
    short,
    cell,
    join,
    link,
    refs,
    card,
    placeLink,
    eyebrow,
    family,
    // A sparse year on a global map is not a single-country series.
    get solePlace() {
      return sample && coreApi.m.rankable === false && listed.length === 1 && !has(null)
        ? listed[0]
        : null
    },
    get listed() {
      return listed
    },
    set listed(next) {
      listed = next
    },
    get facet() {
      return facet
    },
    set facet(next) {
      facet = next
    },
    get cut() {
      return cut
    },
    get remember() {
      return remember
    },
    related,
    showTopics,
    overlay,
    mapKey,
    routesView,
    contextRows,
    contextExtras,
    profileBody,
  }
}
