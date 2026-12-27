import {
  channels,
  readUpdateResponse,
  type GrantedMedia,
  type UpdateResponse,
} from '../../domain/src/updates.ts'
import { say } from './locale.ts'
import { readFeed, type Feed } from './feeds.ts'
import {
  element,
  feedCard,
  feedCredit,
  matching,
  updateCard,
  updateNotFound,
  updateTime,
} from './update-cards.ts'

function select(id: string, label: string, choices: [string, string][]) {
  const field = element('select')
  field.id = id
  field.setAttribute('aria-label', label)
  for (const [value, text] of choices) {
    const option = element('option', text)
    option.value = value
    field.append(option)
  }
  return field
}

async function requestUpdate(path: string, signal: AbortSignal) {
  const response = await fetch(path, {
    mode: 'same-origin',
    credentials: 'omit',
    cache: 'no-store',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
  })
  if (response.status !== 200) throw response.status
  const json: unknown = await response.json()
  return json
}

export function offerUpdates<T extends { id: string }>(
  modal: HTMLDialogElement,
  places: readonly T[],
  selected: string | undefined,
  name: (place: T) => string,
) {
  if (!/^https?:$/.test(location.protocol)) return
  const panel = element('details')
  panel.id = 'updates'
  const channel = select('updateChannel', say('Channel', 'Kanal'), [
    ['brief', say('World brief', 'Ringkasan dunia')],
    ['leadership', say('Leadership', 'Kepemimpinan')],
    ['conditions', say('Conditions', 'Kondisi')],
    ['rates', say('Policy rates', 'Suku bunga acuan')],
    ['indicators', say('Indicators', 'Indikator')],
    ['media', say('Images', 'Gambar')],
    ['earthquakes', say('Earthquakes · USGS', 'Gempa · USGS')],
    ['population', say('Population · IDN', 'Penduduk · IDN')],
  ])
  const scope = element('p')
  scope.hidden = true
  const load = element('button', say('Load', 'Muat'))
  load.className = 'solid'
  const status = element('p')
  status.setAttribute('role', 'status')
  status.tabIndex = -1
  const names = new Map(places.map((p) => [p.id, name(p)]))
  const codes = new Set(names.keys())
  const place = select('updatePlace', say('Place', 'Wilayah'), [
    ['', say('All places', 'Semua wilayah')],
    ...Array.from(names).sort((a, b) => a[1].localeCompare(b[1])),
  ])
  const order = select('updateOrder', say('Stories', 'Berita'), [
    ['picks', say('Top picks', 'Berita pilihan')],
    ['priority', say('All · Important first', 'Semua · Terpenting')],
    ['latest', say('All · Latest first', 'Semua · Terbaru')],
  ])
  const filters = element('div'),
    results = element('div')
  filters.hidden = true
  filters.append(place, order)
  const controls = element('div')
  controls.append(channel, load)
  controls.className = filters.className = 'updateFields'
  panel.append(
    element('summary', say('Server updates', 'Pembaruan server')),
    controls,
    scope,
    filters,
    status,
    results,
  )
  modal.querySelector('#about')?.after(panel)
  let active: AbortController | undefined
  function reset() {
    active?.abort()
    active = undefined
    filters.hidden = true
    status.textContent = ''
    load.removeAttribute('aria-busy')
    load.textContent = say('Load', 'Muat')
    results.replaceChildren()
    place.onchange = order.onchange = null
  }
  channel.onchange = () => {
    reset()
    place.value = channel.value === 'brief' ? '' : (selected ?? '')
    order.value = 'picks'
    order.hidden = channel.value !== 'brief'
    scope.textContent = channelScope(channel.value)
    scope.hidden = !scope.textContent
  }
  panel.ontoggle = () => {
    if (!panel.open) reset()
  }
  load.onclick = async () => {
    if (load.hasAttribute('aria-busy')) return
    reset()
    active = new AbortController()
    const { signal } = active
    const current = () => !signal.aborted && modal.open && panel.open && panel.isConnected
    modal.addEventListener(
      'close',
      () => {
        if (!current()) reset()
      },
      { signal },
    )
    load.setAttribute('aria-busy', 'true')
    status.textContent = say('Loading…', 'Memuat…')
    try {
      const key = channel.value
      if (key === 'earthquakes' || key === 'population') {
        const path = key === 'earthquakes' ? '/api/live/v1/earthquakes' : '/api/live/v1/indicators'
        const json = await requestUpdate(path, signal)
        if (current()) displayFeed(readFeed(key, json, Date.now()), signal)
      } else {
        if (!channels.some((c) => c === key)) throw Error('Unknown channel')
        const json = await requestUpdate('/api/live/v1/updates/' + key, signal)
        if (current()) display(readUpdateResponse(key, json, codes, Date.now()), signal)
      }
    } catch (error) {
      if (!current()) return
      status.textContent =
        error === 404 ? updateNotFound() : say('Updates unavailable.', 'Pembaruan tidak tersedia.')
      load.textContent = say('Retry', 'Coba lagi')
    } finally {
      if (!signal.aborted) load.removeAttribute('aria-busy')
    }
  }
  const size = 10
  function displayFeed(feed: Feed, signal: AbortSignal) {
    load.textContent = say('Reload', 'Muat ulang')
    const { header, credit } = feedCredit(feed)
    // The entire edition expires at once, including a valid empty catalog.
    const refresh = watchDeadline(signal, (now) => {
      if (now < feed.expires) return feed.expires
      const focused = results.contains(document.activeElement)
      reset()
      status.textContent = say('This edition has expired.', 'Edisi ini sudah kedaluwarsa.')
      load.textContent = say('Retry', 'Coba lagi')
      if (focused) status.focus()
      return Infinity
    })
    const render = (offset: number) => {
      refresh()
      if (signal.aborted) return
      const visible = feed.items.slice(offset, offset + size)
      status.textContent = visible.length
        ? `${offset + 1}–${offset + visible.length} / ${feed.items.length}`
        : say(
            'No qualifying events in this catalog. This does not mean it is safe.',
            'Tidak ada kejadian yang memenuhi kriteria dalam katalog ini. Ini bukan berarti aman.',
          )
      results.replaceChildren(header, ...visible.map(feedCard))
      if (feed.key === 'population') results.append(credit)
      paginate(offset, feed.items.length, render)
    }
    render(0)
  }
  function paginate(offset: number, count: number, render: (to: number) => void) {
    if (count <= size) return
    const prev = element('button', say('Previous', 'Sebelumnya')),
      next = element('button', say('Next', 'Berikutnya'))
    prev.className = next.className = 'pill'
    prev.disabled = !offset
    next.disabled = offset + size >= count
    function move(to: number) {
      render(to)
      status.focus()
    }
    prev.onclick = () => move(offset - size)
    next.onclick = () => move(offset + size)
    results.append(prev, next)
  }
  function display(update: UpdateResponse, signal: AbortSignal) {
    filters.hidden = false
    load.textContent = say('Reload', 'Muat ulang')
    let offset = 0
    let images = new Map<GrantedMedia, HTMLElement>()

    function render() {
      const rows = matching(update, place.value, order.value)
      if (offset >= rows.length) offset = 0
      const visible = rows.slice(offset, offset + size)
      const count = rows.length
        ? `${offset + 1}–${offset + visible.length} / ${rows.length}`
        : emptyUpdate(update.channel)
      status.textContent = `${count} · ${say('Checked', 'Diperiksa')} ${updateTime(update.checkedAt)}`
      const focused = results.querySelector<HTMLElement>(':focus')
      // Keep only cards still on screen, so one expiry doesn't hide another image.
      const previous = images
      images = new Map()
      results.replaceChildren(
        ...visible.map((item) => {
          const card =
            ('sha256' in item ? previous.get(item) : undefined) ??
            updateCard(item, names.get(item.country)!, {
              getImage: (grant) => requestUpdate('/api/live/v1/updates/media/' + grant, signal),
              refresh,
            })
          if ('sha256' in item) images.set(item, card)
          return card
        }),
      )
      if (focused?.isConnected) focused.focus({ preventScroll: true })
      else if (focused) status.focus()
      paginate(offset, rows.length, (to) => {
        offset = to
        render()
      })
    }
    place.onchange = order.onchange = () => {
      offset = 0
      render()
    }
    const refresh = watchExpiry(update, signal, () => {
      if (!modal.open || !panel.isConnected) return reset()
      render()
    })
    render()
    refresh()
  }
}

function channelScope(channel: string) {
  if (channel === 'earthquakes')
    return say(
      'USGS catalog · M ≥ 2.5 in the 24 hours before generation. No place filter. Not an alert or a safety assessment. The map stays historical.',
      'Katalog USGS · M ≥ 2,5 dalam 24 jam sebelum katalog dibuat. Tanpa filter wilayah. Bukan peringatan atau penilaian keselamatan. Peta tetap historis.',
    )
  if (channel === 'population')
    return say(
      'Indonesia · Annual population, not a live count. Missing years are omitted. The map stays historical.',
      'Indonesia · Data tahunan, bukan jumlah saat ini. Tahun tanpa data dilewati. Peta tetap historis.',
    )
  if (channel === 'indicators')
    return say(
      'Annual real GDP growth and life expectancy at birth for selected economies. A new check does not change the observation year.',
      'Pertumbuhan PDB riil tahunan dan angka harapan hidup saat lahir untuk wilayah tertentu. Pemeriksaan baru tidak mengubah tahun pengamatan.',
    )
  return ''
}

function emptyUpdate(channel: UpdateResponse['channel']) {
  if (channel === 'indicators')
    return say(
      'No current observations for this selection. Missing values are not zero.',
      'Belum ada data terkini untuk pilihan ini. Data yang tidak tersedia bukan nol.',
    )
  if (channel === 'conditions')
    return say(
      'No current assessment. Missing data does not mean safe.',
      'Belum ada penilaian terkini. Tanpa data bukan berarti aman.',
    )
  if (channel === 'leadership')
    return say(
      'No verified record. The office may still be filled.',
      'Belum ada data terverifikasi. Jabatan belum tentu kosong.',
    )
  return say('No current records.', 'Belum ada data terkini.')
}

// Browser timers can pause in the background. Recheck on resume without a request
// or replacing focused links and images if no records have expired.
function watchExpiry(update: UpdateResponse, signal: AbortSignal, render: () => void) {
  return watchDeadline(signal, (now) => {
    const count = update.items.length
    let deadline = Infinity
    // Image rechecks can shorten a grant. Keep one timer for the entire edition.
    for (let i = count - 1; i >= 0; i--) {
      const end = Date.parse(update.items[i].expiresAt)
      if (end <= now) update.items.splice(i, 1)
      else deadline = Math.min(deadline, end)
    }
    if (update.items.length !== count) render()
    return deadline
  })
}

function watchDeadline(signal: AbortSignal, check: (now: number) => number) {
  let timer: number
  function refresh() {
    if (signal.aborted) return
    clearTimeout(timer)
    const deadline = check(Date.now())
    if (deadline !== Infinity && !signal.aborted)
      timer = window.setTimeout(refresh, Math.min(deadline - Date.now(), 2_147_483_647))
  }
  signal.addEventListener('abort', () => clearTimeout(timer))
  window.addEventListener('pageshow', refresh, { signal })
  document.addEventListener('visibilitychange', refresh, { signal })
  return refresh
}
