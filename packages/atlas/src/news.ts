import { configureStore } from '@reduxjs/toolkit'
import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query'
import { readBulletin, type Bulletin } from '../../domain/src/news.ts'
import { element } from './update-cards.ts'
import { say } from './locale.ts'

// Keep this cache entirely out of portable editions and reader backups.
// A refresh never replaces the story or moves a reader between pages.
export function mountNews(panel: HTMLElement) {
  const api = createApi({
    baseQuery: fakeBaseQuery<string>(),
    endpoints: (builder) => ({
      latest: builder.query<Bulletin, void>({
        async queryFn(_, context) {
          try {
            const response = await fetch('/api/live/v1/news', {
              cache: 'no-store',
              redirect: 'error',
              credentials: 'omit',
              signal: AbortSignal.any([context.signal, AbortSignal.timeout(9000)]),
            })
            if (!response.ok) throw Error()
            return { data: readBulletin(await response.json()) }
          } catch {
            return { error: 'unavailable' }
          }
        },
      }),
    }),
  })
  const cache = configureStore({
    reducer: { api: api.reducer },
    devTools: false,
    middleware: (get) => get().concat(api.middleware),
  })
  const request = cache.dispatch(
    api.endpoints.latest.initiate(undefined, { subscriptionOptions: { pollingInterval: 60000 } }),
  )
  const select = api.endpoints.latest.select()
  const status = element('p'),
    list = element('div'),
    refresh = element('button', say('Refresh', 'Perbarui'))
  status.setAttribute('role', 'status')
  list.className = 'feedList'
  refresh.onclick = () => {
    void request.refetch()
  }
  panel.append(
    element('h2', say('World news', 'Berita dunia')),
    element(
      'p',
      say(
        'English headlines indexed by GDELT. Times show when GDELT first saw each report. Coverage is partial and reports may change.',
        'Tajuk berbahasa Inggris dari GDELT. Waktu menunjukkan saat laporan terindeks. Liputan terbatas dan laporan bisa berubah.',
      ),
    ),
    status,
    list,
    refresh,
  )
  function time(iso: string) {
    const t = element('time', iso.slice(0, 16).replace('T', ' ') + ' UTC')
    t.dateTime = iso
    return t
  }
  let previous: Bulletin | undefined
  function draw() {
    const { data, isError, isLoading } = select(cache.getState())
    const focused = document.activeElement
    const url =
      focused instanceof window.HTMLAnchorElement && list.contains(focused)
        ? focused.href
        : undefined
    const age = data ? Date.now() - Date.parse(data.fetchedAt) : Infinity
    refresh.setAttribute('aria-busy', String(isLoading))
    status.textContent =
      isError || (!data && !isLoading) || (data && age > 86400000)
        ? say('Unavailable', 'Tidak tersedia')
        : !data
          ? say('Checking…', 'Memeriksa…')
          : age > 30 * 60000
            ? say('Delayed', 'Tertunda')
            : say('Checked', 'Diperiksa')
    if (!data || age > 86400000) {
      list.replaceChildren()
      if (url) refresh.focus({ preventScroll: true })
      previous = undefined
      return
    }
    status.append(' · ', time(data.fetchedAt))
    if (previous === data) return
    previous = data
    list.replaceChildren()
    if (!data.items.length)
      list.append(
        element(
          'p',
          say(
            'No matching reports in this edition.',
            'Tidak ada laporan yang cocok dalam edisi ini.',
          ),
        ),
      )
    for (const item of data.items) {
      const link = element('a')
      link.href = item.url
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      const title = element('span', item.title)
      title.lang = 'en'
      const meta = element('small', item.source + ' ↗ · ')
      meta.append(time(item.seenAt))
      link.append(title, meta)
      list.append(link)
    }
    if (url) {
      const matching = Array.from(list.querySelectorAll('a')).find((a) => a.href === url)
      if (matching) matching.focus()
      else refresh.focus({ preventScroll: true })
    }
  }
  draw()
  const unsubscribe = cache.subscribe(draw)
  return () => {
    unsubscribe()
    request.unsubscribe()
    request.abort()
    cache.dispatch(api.util.resetApiState())
  }
}
