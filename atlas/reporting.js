// No provider requests, stored stories or timers in the portable file.
let expiryTimer, requestForStories
function reportButton() {
  return location.protocol === 'file:'
    ? ''
    : '<div class="section"><button id="reporting" class="plain">' +
        (profile ? 'Recent country reporting' : 'Look for related reporting') +
        ' →</button><div id="headlines" aria-live="polite"></div></div>'
}
function resetReports() {
  clearTimeout(expiryTimer)
  requestForStories?.abort()
}
async function showReports() {
  resetReports()
  const slot = $('#headlines'),
    key = m.id,
    place = a?.n,
    isProfile = profile
  const controller = new AbortController()
  requestForStories = controller
  slot.textContent = 'Checking available reports…'
  const u = new URL('/api/v1/stories', location.origin)
  u.searchParams.set('limit', '100')
  if (place) u.searchParams.set('country', place)
  const words = (s) =>
      normal(s)
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim(),
    term = words(m.resource || m.title.split(' · ')[0]),
    match =
      war() || key === 'battle-deaths' || key === 'ukraine-war'
        ? (t) => t.topic === 'Conflict'
        : (t) => term && ` ${words(t.title)} `.includes(` ${term} `)
  try {
    let r = await fetch(u, {
      cache: 'no-store',
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(9000)]),
    })
    if (!r.ok) throw Error()
    let items = (await r.json()).data.filter(
      (t) =>
        (!place || t.country === place) && /^https:\/\//.test(t.url) && (isProfile || match(t)),
    )
    function refresh() {
      if (!slot.isConnected || controller.signal.aborted) return
      let live = items.filter(
        (t) => Date.parse(t.expiresAt) > Date.now() && Date.parse(t.publishedAt) <= Date.now(),
      )
      slot.dataset.ready = 'true'
      slot.innerHTML =
        join(
          live.map(
            (t) =>
              `<article class="entry">${link(t.url, t.title)}<p class="hint">${esc(t.publisher)} · ${esc(t.publishedAt.slice(0, 10))} · ${esc(t.kind)} ${esc(t.author || '')} ${link(t.licenseUrl, t.license || '')}</p></article>`,
          ),
        ) || 'No matching reports in the current selection.'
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
