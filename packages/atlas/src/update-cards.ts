import {
  brief,
  lastMove,
  type UpdateResponse,
  type GrantedMedia,
} from '../../domain/src/updates.ts'
import { localNumber, say } from './locale.ts'
import type { Feed } from './feeds.ts'

export function element<K extends keyof HTMLElementTagNameMap>(tag: K, text = '') {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}

function link(label: string, url: string) {
  const anchor = element('a', label)
  anchor.href = url
  anchor.target = '_blank'
  anchor.rel = 'noopener noreferrer'
  return anchor
}

export function matching(update: UpdateResponse, country: string, order: string) {
  const now = Date.now()
  const matches = (item: { country: string; expiresAt: string }) =>
    (!country || item.country === country) && Date.parse(item.expiresAt) > now
  if (update.channel !== 'brief') return update.items.filter(matches)
  const stories = update.items.filter(matches)
  if (order === 'picks') return brief(stories)
  return stories.sort(
    (a, b) =>
      (order === 'priority' ? b.priority - a.priority : 0) ||
      b.publishedAt.localeCompare(a.publishedAt),
  )
}

export function updateTime(iso: string) {
  return iso.slice(0, 16).replace('T', ' ') + ' UTC'
}

function feedTime(ms: number) {
  return new Date(ms).toISOString().slice(0, 19).replace('T', ' ') + ' UTC'
}
export function feedCredit(feed: Feed) {
  const credit = element('div'),
    header = element('div')
  header.lang = credit.lang = document.documentElement.lang
  header.append(
    element('strong', feed.key === 'population' ? 'World Bank · SP.POP.TOTL' : feed.attribution),
    element(
      'small',
      (feed.key === 'population' ? say('Released', 'Dirilis') : say('Generated', 'Dibuat')) +
        ' · ' +
        feedTime(feed.source),
    ),
    element('small', say('Retrieved', 'Diambil') + ' · ' + feedTime(feed.fetched)),
    element('small', say('Expires', 'Kedaluwarsa') + ' · ' + feedTime(feed.expires)),
  )
  if (feed.key === 'population') {
    const links = element('div')
    links.className = 'feedLinks'
    links.append(
      link('World Bank', 'https://data.worldbank.org/indicator/SP.POP.TOTL?locations=ID'),
      link(
        say('Terms', 'Ketentuan'),
        'https://www.worldbank.org/ext/en/legal/terms-conditions/datasets',
      ),
      link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'),
    )
    credit.append(
      element('small', feed.attribution),
      element(
        'small',
        say(
          'Data selected, reordered and reformatted.',
          'Data dipilih, diurutkan ulang, dan diformat ulang.',
        ),
      ),
      links,
    )
  }
  return { header, credit }
}
export function feedCard(row: Feed['items'][number]) {
  const card = element('article')
  card.lang = document.documentElement.lang
  if ('year' in row) {
    card.append(
      element('strong', `Indonesia · ${row.year}`),
      element('h3', `${localNumber(row.value, 0)} ${say('people', 'orang')}`),
    )
    if (row.observationStatus) {
      const estimate = row.observationStatus === 'E' ? ' · ' + say('Estimate', 'Estimasi') : ''
      card.append(element('small', `Status: ${row.observationStatus}${estimate}`))
    }
    return card
  }
  const number = (value: number) => localNumber(value, 15).replace('-', '−')
  const review =
    row.review === 'reviewed' ? say('Reviewed', 'Ditinjau') : say('Automatic', 'Otomatis')
  card.append(
    element('h3', `M ${number(row.magnitude)} (${row.magnitudeType}) · ${review}`),
    element('p', say('Occurred', 'Terjadi') + ' · ' + feedTime(row.occurred)),
    element(
      'p',
      `${say('Latitude', 'Lintang')} ${number(row.latitude)}° · ${say('Longitude', 'Bujur')} ${number(row.longitude)}° · ${say('Depth', 'Kedalaman')} ${number(row.depthKm)} km`,
    ),
    element('small', say('Updated', 'Diperbarui') + ' · ' + feedTime(row.updated)),
    link('USGS · ' + row.id, row.url),
  )
  return card
}

export function updateNotFound() {
  return say(
    'This channel may not be enabled, or the content may be missing or withdrawn.',
    'Kanal ini mungkin belum diaktifkan, atau kontennya tidak ditemukan atau sudah ditarik.',
  )
}

type Images = { getImage: (grant: string) => Promise<unknown>; refresh: () => void }

function imageAction(item: GrantedMedia, { getImage, refresh }: Images) {
  const box = element('div')
  const show = say('Show image', 'Tampilkan gambar')
  const button = element('button', show)
  button.className = 'pill'
  const message = element('span')
  message.setAttribute('role', 'status')
  box.append(button, message)
  function current() {
    if (Date.now() >= Date.parse(item.expiresAt)) {
      refresh()
      return false
    }
    return box.isConnected
  }
  button.onclick = async () => {
    if (!current() || button.hasAttribute('aria-busy')) return
    const visible = box.querySelector('img')
    if (visible) {
      visible.remove()
      button.textContent = show
      return
    }
    button.setAttribute('aria-busy', 'true')
    message.textContent = say('Loading…', 'Memuat…')
    try {
      // The server rechecks approval and (for portraits) the current country/person link.
      const data = await getImage(item.grant)
      if (
        !data ||
        typeof data !== 'object' ||
        Object.keys(data).length !== 2 ||
        !('expiresAt' in data) ||
        typeof data.expiresAt !== 'string' ||
        data.expiresAt.length !== 24 ||
        new Date(data.expiresAt).toISOString() !== data.expiresAt ||
        !('jpeg' in data) ||
        typeof data.jpeg !== 'string' ||
        data.jpeg.length % 4 !== 0 ||
        !/^\/9j\/[a-zA-Z0-9+/]*={0,2}$/.test(data.jpeg)
      )
        throw Error('Invalid image')
      // Narrow the edition itself, even if a filter replaced this card during the request.
      if (data.expiresAt < item.expiresAt) {
        item.expiresAt = data.expiresAt
        refresh()
      }
      if (!current()) return
      const image = element('img')
      image.alt = item.caption
      image.src = 'data:image/jpeg;base64,' + data.jpeg
      await image.decode()
      if (!current()) return
      box.append(image)
      message.textContent = ''
      button.textContent = say('Hide image', 'Sembunyikan gambar')
    } catch (error) {
      if (!current()) return
      message.textContent =
        error === 404 ? updateNotFound() : say('Image unavailable.', 'Gambar tidak tersedia.')
      button.textContent = say('Retry', 'Coba lagi')
    } finally {
      button.removeAttribute('aria-busy')
    }
  }
  return box
}

export function updateCard(item: UpdateResponse['items'][number], country: string, images: Images) {
  const article = element('article')
  // Preserve verbatim source text through the reader's translation observer.
  article.lang = document.documentElement.lang
  const title = element('h3')
  const refs = element('div')
  article.append(element('strong', country), title)
  if ('headline' in item) {
    const kind = {
      report: say('Report', 'Laporan'),
      analysis: say('Analysis', 'Analisis'),
      alert: say('Alert', 'Peringatan'),
    }
    title.append(link(item.headline, item.url))
    article.append(element('p', `${kind[item.kind]} · ${updateTime(item.publishedAt)}`))
    refs.append(element('span', item.source))
  } else if ('role' in item) {
    title.textContent = item.name
    article.append(
      element('p', item.role),
      element('small', say('Verified', 'Diverifikasi') + ' · ' + updateTime(item.verifiedAt)),
    )
  } else if ('crisis' in item) {
    title.textContent = item.crisis
    const levels = {
      'very-low': say('Very low', 'Sangat rendah'),
      low: say('Low', 'Rendah'),
      medium: say('Medium', 'Sedang'),
      high: say('High', 'Tinggi'),
      'very-high': say('Very high', 'Sangat tinggi'),
    }
    const severity = item.severity
      ? say('Severity: ', 'Tingkat keparahan: ') + levels[item.severity]
      : say('Unscored does not mean safe.', 'Tanpa skor bukan berarti aman.')
    article.append(
      element('p', severity),
      element('small', say('Assessed', 'Dinilai') + ' · ' + updateTime(item.assessedAt)),
    )
  } else if ('instrument' in item) {
    const [date, level] = item.history.at(-1)!
    const move = lastMove(item)
    title.textContent = `${item.instrument} · ${localNumber(level / 10000, 4)}%`
    const change = move
      ? `${move.basisPoints > 0 ? '+' : ''}${localNumber(move.basisPoints, 2)} ${say('basis points', 'poin basis')} · ${move.date}`
      : say('unknown', 'tidak diketahui')
    article.append(
      element('p', date),
      element('small', say('Last move: ', 'Perubahan terakhir: ') + change),
    )
  } else if ('indicator' in item) {
    const growth = item.indicator === 'NY.GDP.MKTP.KD.ZG'
    const metric = growth
      ? say('Annual real GDP growth', 'Pertumbuhan PDB riil tahunan')
      : say('Life expectancy at birth', 'Angka harapan hidup saat lahir')
    const unit = growth ? '%' : say(' years', ' tahun')
    title.textContent = `${metric} · ${localNumber(item.value, 3)}${unit}`
    article.append(
      element('p', String(item.year) + (item.status ? ` · Status: ${item.status}` : '')),
      element('small', say('Source date', 'Tanggal sumber') + ' · ' + updateTime(item.sourceAt)),
      element('small', say('Expires', 'Kedaluwarsa') + ' · ' + updateTime(item.expiresAt)),
    )
  } else {
    title.textContent = item.caption
    article.append(
      element('small', say('Verified', 'Diverifikasi') + ' · ' + updateTime(item.verifiedAt)),
      imageAction(item, images),
    )
  }
  if (!('headline' in item)) refs.append(link(item.source, item.url))
  refs.append(link(say('Terms', 'Ketentuan'), item.terms))
  article.append(refs, element('small', item.credit))
  return article
}
