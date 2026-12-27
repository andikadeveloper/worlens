// Fields projected by the optional same-origin preview, not the public snapshot.
interface Report {
  country: string
  title: string
  url: string
  topic: string
  publisher: string
  kind: string
  publishedAt: string
  expiresAt: string
  author?: string | null
  license?: string | null
  licenseUrl?: string | null
}

interface ReportingDeps {
  coreApi: {
    readonly profile: boolean
    readonly a: { n: string } | null
    readonly m: { id: string; resource?: string; title: string }
    $(
      selector: '#headlines',
    ): Pick<HTMLElement, 'isConnected' | 'innerHTML' | 'dataset' | 'textContent'>
    esc(s: string): string
  }
  readerApi: { normal(s: string): string }
  exploreApi: {
    war(): boolean
    join(rows: string[]): string
    link(url: string | null | undefined, label: string): string
  }
}

export function createReporting({ coreApi, readerApi, exploreApi }: ReportingDeps) {
  const { $, esc } = coreApi
  const { normal } = readerApi
  const { war, join, link } = exploreApi
  // No provider requests, stored stories or timers in the portable file.
  let expiryTimer: ReturnType<typeof setTimeout> | undefined,
    requestForStories: AbortController | undefined
  function reportButton() {
    return location.protocol === 'file:'
      ? ''
      : '<div class="section"><button id="reporting" class="plain">' +
          (coreApi.profile ? 'Recent country reporting' : 'Look for related reporting') +
          ' →</button><div id="headlines" aria-live="polite"></div></div>'
  }
  function resetReports() {
    clearTimeout(expiryTimer)
    requestForStories?.abort()
  }
  async function showReports() {
    resetReports()
    const slot = $('#headlines'),
      key = coreApi.m.id,
      place = coreApi.a?.n,
      isProfile = coreApi.profile
    const controller = new AbortController()
    requestForStories = controller
    delete slot.dataset.ready
    slot.textContent = 'Checking available reports…'
    const u = new URL('/api/v1/stories', location.origin)
    u.searchParams.set('limit', '100')
    if (place) u.searchParams.set('country', place)
    const words = (s: string) =>
        normal(s)
          .replace(/[^\p{L}\p{N}]+/gu, ' ')
          .trim(),
      term = words(coreApi.m.resource || coreApi.m.title.split(' · ')[0]),
      match =
        war() || key === 'battle-deaths' || key === 'ukraine-war'
          ? (t: Report) => t.topic === 'Conflict'
          : (t: Report) => term && ` ${words(t.title)} `.includes(` ${term} `)
    try {
      const r = await fetch(u, {
        cache: 'no-store',
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(9000)]),
      })
      if (!r.ok) throw Error()
      const { data }: { data: Report[] } = await r.json()
      const items = data.filter(
        (t) =>
          (!place || t.country === place) && /^https:\/\//.test(t.url) && (isProfile || match(t)),
      )
      const refresh = () => {
        if (!slot.isConnected || controller.signal.aborted) return
        const live = items.filter(
          (t) => Date.parse(t.expiresAt) > Date.now() && Date.parse(t.publishedAt) <= Date.now(),
        )
        slot.innerHTML =
          join(
            live.map(
              (t) =>
                `<article class="entry">${link(t.url, t.title)}<p class="hint">${esc(t.publisher)} · ${esc(t.publishedAt.slice(0, 10))} · ${esc(t.kind)} ${esc(t.author || '')} ${link(t.licenseUrl, t.license || '')}</p></article>`,
            ),
          ) || 'No matching reports in the current selection.'
        slot.dataset.ready = 'true'
        if (live.length)
          expiryTimer = setTimeout(
            refresh,
            Math.min(
              2147483647,
              Math.max(1, Math.min(...live.map((t) => Date.parse(t.expiresAt))) - Date.now() + 1),
            ),
          )
      }
      refresh()
    } catch {
      if (slot.isConnected && !controller.signal.aborted)
        slot.textContent = 'Reports unavailable. Select the button above to retry.'
    }
  }

  return { reportButton, resetReports, showReports }
}
