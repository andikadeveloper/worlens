import { readFeed, type Feed } from './feeds.ts'
import { brief, readUpdateResponse, type Story } from '../../domain/src/updates.ts'
import { element, feedCard, feedCredit, updateCard, updateTime } from './update-cards.ts'

const paths = {
  earthquakes: '/api/live/v1/earthquakes',
  population: '/api/live/v1/indicators',
  brief: '/api/live/v1/updates/brief',
}

// Compare decimal digits and order without expanding exponents. Equivalent
// spellings (2.50, 25e-1) must survive, unlike a value rounded up to 2.5.
function decimal(token: string) {
  const [mantissa, exponent = '0'] = token.replace(/^-/, '').split(/[eE]/)
  const [whole, fraction = ''] = mantissa.split('.')
  const digits = (whole + fraction).replace(/^0+/, '')
  if (!digits) return '0'
  const order = digits.length - fraction.length + Number(exponent)
  return `${digits.replace(/([1-9])0+$/, '$1')}e${order}`
}

function parseEdition(text: string): unknown {
  // As in parsePublication, each unquoted colon must have a surviving key.
  // Inspect the wire tokens directly even in browsers without reviver source.
  let members = 0
  let quoted = false
  for (const [token] of text.matchAll(/\\.|"|:|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g)) {
    if (token === '"') quoted = !quoted
    else if (!quoted && token === ':') members++
    else if (!quoted) {
      const value = Number(token)
      const canonical = String(value)
      if (!Number.isFinite(value) || (token !== canonical && decimal(token) !== decimal(canonical)))
        throw Error('Lossy edition number')
    }
  }
  const data: unknown = JSON.parse(text, (_key: string, value: unknown) => {
    if (value !== null && typeof value === 'object' && !Array.isArray(value))
      members -= Object.keys(value).length
    return value
  })
  if (members !== 0) throw Error('Duplicate edition key')
  return data
}

async function request(key: keyof typeof paths, session: AbortSignal): Promise<unknown> {
  const controller = new AbortController()
  const signal = AbortSignal.any([session, controller.signal])
  const timer = window.setTimeout(() => controller.abort(), 8000)
  const cancelTimeout = () => clearTimeout(timer)
  session.addEventListener('abort', cancelTimeout, { once: true })
  const limit = 1024 * 1024
  try {
    const response = await fetch(paths[key], {
      mode: 'same-origin',
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal,
    })
    const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
    if (
      response.status !== 200 ||
      type !== 'application/json' ||
      !response.body ||
      Number(response.headers.get('content-length')) > limit
    )
      throw Error('Unavailable')
    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8', { fatal: true })
    let size = 0,
      text = ''
    for (;;) {
      signal.throwIfAborted()
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) throw Error('Too large')
      text += decoder.decode(value, { stream: true })
    }
    signal.throwIfAborted()
    return parseEdition(text + decoder.decode())
  } catch (error) {
    controller.abort()
    throw error
  } finally {
    session.removeEventListener('abort', cancelTimeout)
    cancelTimeout()
  }
}

export function mountToday(
  root: HTMLElement,
  language: 'en' | 'id',
  countries: readonly string[],
  names: ReadonlyMap<string, string>,
): () => void {
  const say = (en: string, id: string) => (language === 'id' ? id : en)
  const followed = countries.includes('IDN')
  const panel = element('section')
  panel.lang = language
  panel.className = 'feedToday'
  const load = element('button', say('Check for updates', 'Periksa pembaruan'))
  load.type = 'button'
  load.className = 'solid'
  panel.append(
    element('h2', say('Today', 'Hari ini')),
    element(
      'p',
      say(
        'Check this server for USGS earthquakes and Indonesia’s annual population from the World Bank. The globe stays historical.',
        'Periksa data gempa USGS dan jumlah penduduk tahunan Indonesia dari Bank Dunia di server ini. Peta tetap historis.',
      ),
    ),
    load,
  )
  const session = new AbortController()
  type Reports = Map<string, Map<string, number>>
  let previous: { fetched: number; events: Reports } | undefined
  function pruneComparison(now: number) {
    if (previous && now < previous.fetched) previous = undefined
    let next = Infinity
    if (!previous) return next
    for (const [event, reports] of previous.events) {
      for (const [key, expires] of reports) {
        if (now >= expires) reports.delete(key)
        else next = Math.min(next, expires)
      }
      if (!reports.size) previous.events.delete(event)
    }
    return next
  }
  function compare(items: Story[], fetched: number, now: number) {
    // A reply can arrive after a deadline but before the timer runs.
    pruneComparison(now)
    // Compare all reports, not just the three picks; reranking isn't a new development.
    const current: Reports = new Map()
    const changes = new WeakMap<Story, string>()
    for (const story of items) {
      const { event, country, kind, headline, source, url } = story
      const title = headline.normalize('NFKC').trim().toLowerCase().replace(/\s+/gu, ' ')
      const link = new URL(url)
      link.hash = ''
      const key = JSON.stringify([country, kind, title, source, link.href])
      const known = previous?.events.get(event)
      if (previous && !known?.has(key))
        changes.set(story, known ? say('Updated', 'Diperbarui') : say('New', 'Baru'))
      const reports = current.get(event) ?? new Map<string, number>()
      // Equivalent reports share a key only while at least one of them is current.
      reports.set(key, Math.max(reports.get(key) ?? -Infinity, Date.parse(story.expiresAt)))
      current.set(event, reports)
    }
    previous = { fetched, events: current }
    return changes
  }
  function channel(key: keyof typeof paths) {
    const group = element('section')
    group.dataset.channel = key
    const label = {
      earthquakes: say('Earthquakes · USGS', 'Gempa · USGS'),
      population: say('Population · World Bank', 'Penduduk · Bank Dunia'),
      brief: say('World Brief', 'Ringkasan Dunia'),
    }[key]
    const status = element('p')
    status.setAttribute('role', 'status')
    status.tabIndex = -1
    const results = element('div')
    group.append(status, results)
    let validity:
      | {
          fetched: number
          expires: number
          refresh?: (now: number) => void
          dayLabel?: HTMLElement
        }
      | undefined
    let timer: number | undefined
    function state(name: string, message: string) {
      validity = undefined
      // Loading and failed checks drop the cards, not the last successful comparison.
      recheck()
      group.dataset.state = name
      status.textContent = `${label} · ${message}`
      const focused = results.contains(document.activeElement)
      results.replaceChildren()
      if (focused) status.focus({ preventScroll: true })
    }
    function expire() {
      state('expired', say('This edition has expired.', 'Edisi ini sudah kedaluwarsa.'))
    }
    function unavailable() {
      state('unavailable', say('Updates unavailable.', 'Pembaruan tidak tersedia.'))
    }
    function recheck() {
      clearTimeout(timer)
      const now = Date.now()
      let deadline = key === 'brief' ? pruneComparison(now) : Infinity
      if (validity) {
        if (now < validity.fetched) return unavailable()
        if (now >= validity.expires) return validity.refresh ? validity.refresh(now) : expire()
        deadline = Math.min(deadline, validity.expires)
      }
      if (validity?.dayLabel) {
        const checked = new Date(validity.fetched).toISOString().slice(0, 10)
        const sameDay = checked === new Date(now).toISOString().slice(0, 10)
        const label = sameDay
          ? say('Checked today', 'Pemeriksaan hari ini')
          : say('Earlier check', 'Pemeriksaan sebelumnya')
        validity.dayLabel.textContent = `${label} · ${checked} UTC`
        if (sameDay) deadline = Math.min(deadline, Date.parse(checked) + 86_400_000)
      }
      // Long-lived annual releases exceed the browser's signed timer range.
      if (Number.isFinite(deadline))
        timer = window.setTimeout(recheck, Math.min(deadline - now, 2_147_483_647))
    }
    const { signal } = session
    document.addEventListener('visibilitychange', recheck, { signal })
    window.addEventListener('pageshow', recheck, { signal })
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        validity = undefined
        if (key === 'brief') previous = undefined
        // The caller can keep the cleanup function, and with it the detached panel.
        delete group.dataset.state
        status.textContent = ''
        results.replaceChildren()
      },
      { once: true },
    )
    function displayBrief(data: unknown, now: number) {
      const edition = readUpdateResponse('brief', data, new Set(names.keys()), now)
      if (edition.channel !== 'brief') throw Error('Invalid brief')
      // Even an entirely expired, validated edition replaces the last comparison.
      const fetched = Date.parse(edition.checkedAt)
      const changes = compare(edition.items, fetched, now)
      if (
        !edition.items.length &&
        data &&
        typeof data === 'object' &&
        'items' in data &&
        Array.isArray(data.items) &&
        data.items.length
      )
        return expire()
      const checked = say('Checked', 'Diperiksa') + ' · ' + updateTime(edition.checkedAt)
      const dayLabel = element('p')
      dayLabel.dataset.briefDay = ''
      if (!edition.items.length) {
        state('empty', `${say('No current records.', 'Belum ada data terkini.')} · ${checked}`)
        results.append(dayLabel)
        // Only stories have deadlines. An empty check still ages at midnight and on resume.
        validity = { fetched, expires: Infinity, dayLabel }
        return recheck()
      }
      state('ready', checked)
      const cards = new WeakMap<Story, HTMLElement>()
      const follows = (story: Story) => countries.includes(story.country)
      function cardFor(story: Story) {
        const existing = cards.get(story)
        if (existing) return existing
        const country = names.get(story.country) ?? story.country
        const label = follows(story) ? `${country} · ${say('Following', 'Diikuti')}` : country
        const card = updateCard(story, label, {
          getImage: async () => {
            throw Error('No media in brief')
          },
          refresh: recheck,
        })
        const profile = element(
          'a',
          say(`Explore ${country} in the atlas`, `Jelajahi ${country} di atlas`),
        )
        profile.href = `#country=${story.country}&profile=1`
        const action = element('div')
        action.append(profile)
        card.append(action)
        const change = changes.get(story)
        if (change) card.prepend(element('mark', change), ' ')
        cards.set(story, card)
        return card
      }
      const render = (at: number) => {
        edition.items = edition.items.filter((story) => Date.parse(story.expiresAt) > at)
        const picks = brief(edition.items)
        if (!picks.length) return expire()
        picks.sort((a, b) => Number(follows(b)) - Number(follows(a)))
        const focused = results.querySelector<HTMLElement>(':focus')
        results.replaceChildren(dayLabel, ...picks.map(cardFor))
        if (focused) (focused.isConnected ? focused : status).focus({ preventScroll: true })
        validity = {
          fetched,
          expires: Math.min(...edition.items.map((s) => Date.parse(s.expiresAt))),
          refresh: render,
          dayLabel,
        }
        recheck()
      }
      render(now)
    }
    async function check() {
      state('loading', say('Loading…', 'Memuat…'))
      try {
        const data = await request(key, signal)
        if (signal.aborted) return
        const now = Date.now()
        if (key === 'brief') return displayBrief(data, now)
        if (
          data &&
          typeof data === 'object' &&
          'expiresAt' in data &&
          typeof data.expiresAt === 'string'
        ) {
          const expiry = Date.parse(data.expiresAt)
          if (expiry <= now) {
            // Validate the entire edition at its last valid millisecond, never display it.
            readFeed(key, data, expiry - 1)
            return expire()
          }
        }
        const feed = readFeed(key, data, now)
        if (!feed.items.length)
          state(
            'empty',
            say(
              'No qualifying earthquakes in this catalog. This does not mean it is safe.',
              'Tidak ada gempa yang memenuhi kriteria dalam katalog ini. Ini bukan berarti aman.',
            ),
          )
        else state('ready', say('Latest in this edition', 'Terbaru dalam edisi ini'))
        display(feed, results)
        validity = { fetched: feed.fetched, expires: feed.expires }
        recheck()
      } catch {
        if (!signal.aborted) unavailable()
      }
    }
    return { group, check }
  }
  // Personalize the DOM order only, never the requests.
  const quakes = channel('earthquakes'),
    people = channel('population')
  panel.append(...(followed ? [people.group, quakes.group] : [quakes.group, people.group]))
  const world = channel('brief')
  const checkBrief = element('button', say('Check World Brief', 'Periksa Ringkasan Dunia'))
  checkBrief.type = 'button'
  checkBrief.className = 'solid'
  panel.append(
    element(
      'p',
      say(
        'Reviewed headlines from this server. The historical atlas shows country context, not the exact event location.',
        'Judul berita yang ditinjau di server ini. Atlas historis memberi gambaran tentang negara terkait, bukan lokasi persis kejadian.',
      ),
    ),
    checkBrief,
    world.group,
  )
  root.append(panel)
  function display(feed: Feed, results: HTMLElement) {
    const { header, credit } = feedCredit(feed)
    if (feed.key === 'population') {
      if (followed) {
        const tag = element('strong', say('Following', 'Diikuti'))
        tag.className = 'todayFollow'
        results.append(tag)
      }
      const globe = element(
        'a',
        say('Explore Indonesia on the globe', 'Jelajahi Indonesia di peta'),
      )
      globe.href = '#topic=population&country=IDN&profile=1'
      results.append(
        feedCard(feed.items[0]),
        element(
          'p',
          say(
            'Annual population, not a live count.',
            'Data penduduk tahunan, bukan jumlah saat ini.',
          ),
        ),
        globe,
        header,
        credit,
      )
    } else {
      results.append(
        element(
          'p',
          say(
            'Worldwide · M ≥ 2.5 in the 24 hours before generation. Not an alert or a safety assessment.',
            'Seluruh dunia · M ≥ 2,5 dalam 24 jam sebelum katalog dibuat. Bukan peringatan atau penilaian keselamatan.',
          ),
        ),
        header,
      )
      if (feed.items.length) results.append(feedCard(feed.items[0]))
    }
  }
  function connect(button: HTMLButtonElement, check: () => Promise<unknown>) {
    let busy = false
    button.addEventListener(
      'click',
      async () => {
        if (busy) return
        busy = true
        button.setAttribute('aria-busy', 'true')
        await check()
        if (session.signal.aborted) return
        busy = false
        button.removeAttribute('aria-busy')
      },
      { signal: session.signal },
    )
  }
  connect(load, () => Promise.all([quakes.check(), people.check()]))
  connect(checkBrief, world.check)
  return () => {
    session.abort()
    panel.remove()
  }
}
