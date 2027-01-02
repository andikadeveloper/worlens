import { isFollowed } from '../../domain/src/feed-rank.ts'
import { say } from './locale.ts'
import { courseCover } from './course-cover.ts'
import { courses, foundations } from './courses.ts'
import { mountPilot } from './feed-pilot.ts'
import { byCard, choices, type Deck } from './feed-deck.ts'
import { cardPeriod, cardTitle, type StreamCore } from './feed-slide.ts'
import { readProfile, emptyProfile, toggleItem, type Labels, type Profile } from './feed-profile.ts'

export function cardLinks(
  ids: readonly string[],
  esc: (s: string) => string,
  today?: Pick<Profile, 'following' | 'saved'>,
) {
  const follows = today && new Set(today.following)
  return ids
    .map((id) => {
      const c = byCard.get(id)
      if (!c) return ''
      let note = ''
      if (follows) {
        let match = say('Global mix', 'Seluruh dunia')
        if (isFollowed(c, follows))
          match = c.topics.some((key) => follows.has(key))
            ? say('Topic you follow', 'Topik yang kamu ikuti')
            : say('Place you follow', 'Wilayah yang kamu ikuti')
        if (today.saved.includes(id)) match += say(' · Saved', ' · Tersimpan')
        note = `<small id="pick-${esc(id)}">${esc(match)}</small>`
      }
      const description = note ? ` aria-describedby="pick-${esc(id)}"` : ''
      return `${note}<a href="#read=${esc(id)}"${description}><span>${esc(cardTitle(c))}</span><small>${esc(cardPeriod(c))}</small></a>`
    })
    .join('')
}
export function exerciseLinks(ids: readonly string[], esc: (s: string) => string) {
  return ids
    .map((id) => {
      const c = byCard.get(id)
      return c
        ? `<a href="#practice=${esc(id)}"><span>${esc(say(...c.title))}</span><small>${esc(c.year)}</small></a>`
        : ''
    })
    .join('')
}
export function mountBrowse(
  root: HTMLElement,
  core: StreamCore,
  names: Labels,
  browse: { search: string; filter: string },
  due: () => number,
) {
  const search = root.querySelector<HTMLInputElement>('[data-search-stories]'),
    results = root.querySelector<HTMLElement>('[data-results]')
  if (!search || !results) throw Error('Missing search')
  const { esc } = core
  const filter = document.createElement('select')
  filter.dataset.browseFilter = ''
  const all = say('All topics and regions', 'Semua topik dan kawasan')
  filter.setAttribute('aria-label', all)
  const every = document.createElement('option')
  every.value = ''
  every.textContent = all
  filter.append(every)
  for (const key of ['topics', 'regions'] as const) {
    const group = document.createElement('optgroup')
    group.label = key === 'topics' ? say('Topics', 'Topik') : say('Regions', 'Kawasan')
    for (const id of choices[key]) {
      const opt = document.createElement('option')
      opt.value = key + ':' + id
      opt.textContent = names.get(id) ?? id
      group.append(opt)
    }
    filter.append(group)
  }
  filter.value = browse.filter
  const shortcuts = root.querySelector<HTMLElement>('[data-shelf]')!
  shortcuts.innerHTML = `<div class="courseRow">
    <b>${courses.length} ${say('free courses', 'kursus gratis')}</b>
    <a class="courseCatalogLink" href="#courses">${say('All courses', 'Semua kursus')} →</a>
  </div>
  <a class="shelfFeature" href="#course=${foundations.id}">
    ${courseCover(foundations.id, courses.indexOf(foundations))}
    <span><small>${foundations.lessons.length} ${say('lessons', 'pelajaran')}</small>
    <b>${esc(say(...foundations.title))}</b>${say('View course', 'Lihat kursus')} →</span>
  </a>
  <div class="shelfLinks">
    <a href="#learn">${say('Atlas paths', 'Jalur atlas')}<small>${say('Stories on the globe', 'Cerita di globe')}</small></a>
    <a href="#practice">${say('Practice', 'Latihan')}<small>${say('Daily quiz', 'Kuis harian')} · ${say('flashcards', 'kartu belajar')}<span data-reviews-due></span></small></a>
    <a data-series-start href="#feed">${say('Visual series', 'Seri visual')}</a>
    <a href="#classroom">${say('Classroom', 'Ruang kelas')}</a>
  </div>`
  const reviews = shortcuts.querySelector('[data-reviews-due]')!
  const dayMs = 86_400_000
  let timer: number
  function refreshDue() {
    const now = Date.now()
    window.clearTimeout(timer)
    timer = window.setTimeout(refreshDue, dayMs - (now % dayMs))
    const count = due()
    const text = count ? say(` · ${count} due`, ` · ${count} perlu diulas`) : ''
    if (reviews.textContent !== text) reviews.textContent = text
  }
  refreshDue()
  const controller = new AbortController()
  const options = { signal: controller.signal }
  window.addEventListener('pageshow', refreshDue, options)
  window.addEventListener('focus', refreshDue, options)
  document.addEventListener('visibilitychange', refreshDue, options)
  search.after(filter)
  const status = document.createElement('div')
  status.setAttribute('role', 'status')
  const list = document.createElement('div')
  results.append(status, list)
  // The reader measures .feedTabs when restoring focus after Back or a resize.
  // On short screens leave room for the results instead of pinning the fields.
  const bar = search.parentElement!
  const tall = window.matchMedia('(min-height: 480px)')
  const pin = () =>
    bar.classList.toggle('feedTabs', tall.matches && !!(browse.search.trim() || browse.filter))
  tall.addEventListener('change', pin, options)
  function update(value: string) {
    if (!results) return
    const q = value.trim().toLowerCase()
    const matches = (tokens: readonly string[]) => tokens.some((s) => s.toLowerCase().includes(q))
    const [key, id] = filter.value.split(':')
    const places = !key && q ? core.places.filter((p) => matches([p.id, p.n, core.name(p)])) : []
    const matched = Array.from(byCard.values())
      .filter((c) => !c.field || q || key)
      .filter((c) => !key || (key === 'topics' ? c.topics : c.regions).includes(id))
      .filter(
        (c) =>
          value === '#read=' + c.id ||
          (c.field && value === '#practice=' + c.id) ||
          matches([
            cardTitle(c),
            say(...c.title),
            ...c.countries,
            ...[...c.countries, ...c.regions, ...c.topics].map((k) => names.get(k) ?? k),
          ]),
      )
    const ids = matched.filter((c) => !c.field || value === '#read=' + c.id).map((c) => c.id)
    const exercises = matched.filter((c) => c.field && value !== '#read=' + c.id).map((c) => c.id)
    const extra = say('Practice', 'Latihan')
    // Keep result links next in the tab order while searching or filtering.
    const active = !!(q || key)
    pin()
    if (active) results.after(shortcuts)
    else results.before(shortcuts)
    if (!places.length && !matched.length) {
      if (!results.contains(status)) results.prepend(status)
      status.removeAttribute('class')
      status.textContent = say(
        'No matches. Try a country code or another topic.',
        'Tidak ada hasil. Coba kode negara atau topik lain.',
      )
      list.replaceChildren()
      return
    }
    if (filter.nextElementSibling !== status) filter.after(status)
    status.className = active ? '' : 'feedResultCount'
    status.textContent =
      `${say('Places', 'Wilayah')}: ${places.length} · ${say('Stories', 'Cerita')}: ${ids.length}` +
      (exercises.length ? ` · ${extra}: ${exercises.length}` : '')
    list.innerHTML =
      (places.length
        ? `<h2>${say('Places', 'Wilayah')}</h2><div class="feedList">${places.map((p) => `<a href="#topic=population&amp;country=${esc(p.id)}&amp;profile=1">${esc(core.name(p))} <small>${esc(p.id)}</small></a>`).join('')}</div>`
        : '') +
      (ids.length
        ? `<h2>${say('Stories', 'Cerita')} · ${ids.length}</h2><div class="feedList">${cardLinks(ids, esc)}</div>`
        : '') +
      (exercises.length
        ? `<h2>${extra} · ${exercises.length}</h2><div class="feedList">${exerciseLinks(exercises, esc)}</div>`
        : '')
  }
  search.value = browse.search
  update(browse.search)
  filter.onchange = search.oninput = () => {
    browse.search = search.value
    browse.filter = filter.value
    update(search.value)
    // When refining a long list, show its new beginning without unpinning the fields.
    if (tall.matches && root.scrollTop) {
      const top = bar.classList.contains('feedTabs') ? results.offsetTop - bar.offsetHeight : 0
      root.scrollTop = Math.min(root.scrollTop, top)
    }
  }
  return () => {
    window.clearTimeout(timer)
    controller.abort()
  }
}
const key = 'worlens.feed.copy.1'
const copyLimit = 65536
export function loadCopy() {
  try {
    const raw = window.localStorage.getItem(key)
    return raw && raw.length < copyLimit ? readProfile(JSON.parse(raw)) : null
  } catch {
    return null
  }
}
export function mountLibrary(
  sheet: HTMLElement,
  profile: Profile,
  names: Labels,
  deck: Deck,
  esc: (s: string) => string,
  icon: (path: string) => string,
  preferences: string,
  restore: (p: Profile) => void,
  render: () => void,
  changeMode: () => void,
) {
  const area = document.createElement('section')
  const history = deck.history()
  const empty = say(
    'Bookmark a story to keep it here.',
    'Tandai cerita untuk menyimpannya di sini.',
  )
  const noFollows = say(
    'Open ••• on a story to follow its countries, regions and topics.',
    'Buka ••• pada cerita untuk mengikuti negara, kawasan dan topiknya.',
  )
  const saved = profile.saved.filter((id) => byCard.has(id))
  const missing = profile.saved.length - saved.length
  const cleanup = missing
    ? `<button data-remove-unavailable="saved">${say('Remove unavailable saved stories', 'Hapus cerita tersimpan yang tidak tersedia')} (${missing})</button>`
    : ''
  function unfollowButton(key: string) {
    // The label dictionary also includes survey choices and places with no stories.
    const available =
      choices.topics.includes(key) ||
      choices.countries.includes(key) ||
      choices.regions.some((region) => key === 'region-' + region)
    let label = esc(
      available ? (names.get(key) ?? key) : `${key} (${say('Unavailable', 'Tidak tersedia')})`,
    )
    SELF_HOSTED: if (!available && location.protocol !== 'file:' && /^[A-Z]{3}$/.test(key)) {
      const country = names.get(key)
      if (country) label = esc(`${country} (${say('World Brief only', 'khusus Ringkasan Dunia')})`)
    }
    return `<button data-unfollow="${esc(key)}" aria-label="${say('Unfollow', 'Berhenti mengikuti')} ${label}">${label} ×</button>`
  }
  const arrow = icon('M9 5l7 7-7 7')
  area.className = 'feedLibrary'
  area.innerHTML = `<section aria-labelledby="libraryTitle">
  <h2 id="libraryTitle">${say('Library', 'Koleksi')}</h2>
  <a class="feedSetting" href="#my-world">${icon('M5 3h14v18H5z M5 17h14 M12 6a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M8 10h8 M12 6q-3 4 0 8 3-4 0-8')}<span>${say('My World', 'Duniaku')}<small>${say('Passport, watchlist and progress', 'Paspor, pantauan, dan kemajuan')}</small></span>${arrow}</a>
  <h3 tabindex="-1" data-saved-heading>${icon('M6 3h12v18l-6-4-6 4Z')}${say('Saved stories', 'Cerita tersimpan')}</h3>
  <div class="feedList" data-bookmarks>${cleanup}${profile.saved.length ? cardLinks(saved, esc) : empty}</div>
  <h3 tabindex="-1" data-following-heading>${icon('M4 18a14 14 0 0 1 14-14M9 18a9 9 0 0 1 9-9M14 18a4 4 0 0 1 4-4')}${say('Following', 'Mengikuti')}</h3>
  <div data-options>${profile.following.map(unfollowButton).join('') || noFollows}</div>
  ${history.length ? `<details><summary>${say('Recent stories', 'Cerita terakhir')}</summary><div class="feedList">${cardLinks(history, esc)}</div></details>` : ''}
  </section>
  <div><section aria-labelledby="preferencesTitle">
  <h2 id="preferencesTitle">${say('Preferences', 'Preferensi')}</h2>
  <a class="feedSetting" href="#interests">${icon('M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z')}<span>${say('Edit interests', 'Ubah minat')}<small data-preferences>${esc(preferences)}</small></span>${arrow}</a>
  ${profile.hidden.length ? `<button data-unhide>${say('Restore hidden stories', 'Tampilkan lagi cerita tersembunyi')} (${profile.hidden.length})</button>` : ''}
  </section>
  <section aria-labelledby="privacyTitle">
  <h2 id="privacyTitle">${say('Privacy and data', 'Privasi dan data')}</h2>
  <h3>${say('Session activity', 'Aktivitas sesi')}</h3>
  <p>${say('Stories you open or skip and your feedback shape this feed. Activity stays in this tab.', 'Cerita yang kamu buka atau lewati dan masukanmu memengaruhi beranda. Aktivitas tetap di tab ini.')}</p>
  <button class="pill" data-adapt aria-pressed="${deck.adaptive()}">${deck.adaptive() ? say('Pause and clear activity', 'Jeda dan hapus aktivitas') : say('Use session activity', 'Gunakan aktivitas sesi')}</button>
  <h3>${say('Browser copy', 'Salinan peramban')}</h3>
  <p>${say('Save your interests, follows, saved and hidden stories in this browser. Anyone using it can see the copy. Save again to update it.', 'Simpan minat, ikutan, cerita tersimpan dan tersembunyi di peramban ini. Siapa pun yang memakainya dapat melihat salinan ini. Simpan lagi untuk memperbarui.')}</p>
  <div class="feedList"><button data-local-copy>${say('Save a copy on this device', 'Simpan salinan di perangkat ini')}</button><button data-reset-feed>${say('Reset feed and delete browser copy', 'Atur ulang beranda dan hapus salinan peramban')}</button></div><p role="status" data-local-status></p>
  </section></div>`
  sheet.append(area)
  const settings = area.querySelector<HTMLElement>('[aria-labelledby="preferencesTitle"]')
  if (settings) mountPilot(settings, profile)
  const remove = area.querySelector<HTMLButtonElement>('[data-remove-unavailable="saved"]')
  if (remove)
    remove.onclick = () => {
      profile.saved = saved
      remove.remove()
      const list = area.querySelector('[data-bookmarks]')
      if (list && !saved.length) list.textContent = empty
      const target =
        list?.querySelector('a') ?? area.querySelector<HTMLElement>('[data-saved-heading]')
      target?.focus()
    }
  for (const b of area.querySelectorAll<HTMLButtonElement>('[data-unfollow]'))
    b.onclick = () => {
      const id = b.dataset.unfollow
      const list = b.parentElement
      const panel = sheet.parentElement
      if (!id || !list || !panel) return
      toggleItem(profile, 'following', id)
      deck.refreshFollows(profile)
      const adjacent = b.nextElementSibling ?? b.previousElementSibling
      b.remove()
      if (!adjacent) list.textContent = noFollows
      const target = adjacent ?? area.querySelector('[data-following-heading]')
      if (!(target instanceof window.HTMLElement)) return
      target.focus({ preventScroll: true })
      // A wrapped neighbour can be clipped. Move only as far as the panel edge.
      const row = target.getBoundingClientRect()
      const bounds = panel.getBoundingClientRect()
      if (row.top < bounds.top) panel.scrollTop += Math.floor(row.top - bounds.top)
      else if (row.bottom > bounds.bottom) panel.scrollTop += Math.ceil(row.bottom - bounds.bottom)
    }
  area.querySelector('[data-adapt]')?.addEventListener('click', () => {
    changeMode()
    render()
    document.querySelector<HTMLElement>('#stream [data-adapt]')?.focus()
  })
  area.querySelector('[data-unhide]')?.addEventListener('click', () => {
    profile.hidden = []
    render()
  })
  const report = (msg: string) => {
    // Reset rebuilds the sheet, so report on the current copy, not the detached one.
    const status = document.querySelector('#stream [data-local-status]')
    if (!status) return
    status.textContent = msg
    status.scrollIntoView({ block: 'nearest' })
  }
  area.querySelector('[data-local-copy]')?.addEventListener('click', () => {
    try {
      const raw = JSON.stringify(profile)
      if (raw.length < copyLimit && readProfile(profile)) {
        window.localStorage.setItem(key, raw)
        report(say('Copy saved on this browser.', 'Salinan tersimpan di peramban ini.'))
        return
      }
    } catch {
      /* Private modes may refuse storage. */
    }
    report(
      say(
        'Cannot save a copy. Preferences remain in this tab.',
        'Salinan tidak dapat disimpan. Preferensi tetap di tab ini.',
      ),
    )
  })
  area.querySelector('[data-reset-feed]')?.addEventListener('click', () => {
    restore(emptyProfile())
    try {
      window.localStorage.removeItem(key)
    } catch {
      report(say('Could not delete the browser copy.', 'Salinan peramban tidak dapat dihapus.'))
    }
  })
}
