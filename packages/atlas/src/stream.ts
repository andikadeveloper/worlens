import { academyRoute, createAcademy } from './academy.ts'
import { createLearning, learningRoute } from './learning.ts'
import { mountNews } from './news.ts'
import {
  createReaderStore,
  readerProfile,
  loadProfile,
  navigation,
  preferences,
} from './reader-state.ts'
import { say, isIndonesian } from './locale.ts'
import { readProfile, interestDraft, labels, mountInterests, type Profile } from './feed-profile.ts'
import type { AtlasSection, AtlasSnapshot } from './atlas-types.ts'
import { mountAccount } from './feed-sync.ts'
import { dailyStudy, downloadReminder } from './feed-daily.ts'
import { mountToday } from './feed-today.ts'
import { scene } from './feed-scenes.ts'
import { cards } from './feed-catalog.ts'
import { createDeck, choices, utcDay, readId } from './feed-deck.ts'
import { briefTitle, isReadRoute, mountSlide, type StreamCore } from './feed-slide.ts'
import { cardLinks, exerciseLinks, loadCopy, mountBrowse, mountLibrary } from './feed-library.ts'
const interestLists = ['topics', 'regions', 'countries', 'formats'] as const
const icons = [
  'M3 10 12 2l9 8v11h-6v-8H9v8H3Z',
  'M12 6C8 3 6 3 2 4v15c4-1 6-1 10 2 4-3 6-3 10-2V4c-4-1-6-1-10 2v15',
  'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM3 12h18M12 2Q3 12 12 22Q21 12 12 2Z',
]
export function createStream(
  core: StreamCore,
  d3: AtlasSnapshot['d3'],
  icon: (path: string) => string,
) {
  const root = document.createElement('main'),
    nav = document.createElement('nav')
  const account = document.createElement('a')
  account.id = 'stream-you'
  account.href = '#you'
  account.innerHTML = icon('M17 7A5 5 0 1 1 7 7a5 5 0 1 1 10 0M3 22q0-9 9-9t9 9')
  root.id = 'stream'
  nav.id = 'streamPaths'
  root.hidden = nav.hidden = true
  document.body.append(root)
  document.querySelector('#brand')?.after(nav)
  const store = createReaderStore(),
    profile = readerProfile(store)
  let started = false,
    profileLoaded = false
  const deck = createDeck(store)
  const academy = createAcademy(core, d3)
  const course = createLearning(store, root, open)
  const browse = { search: '', filter: '' }
  // An automatic reload replaces this document, but it's still the same tab.
  // Use a single-use handoff. Keep activity, guesses and drafts out of storage.
  const handoff = 'worlens.update.1'
  let offset = 0
  if (history.state?.updateToken) {
    try {
      const raw = window.sessionStorage.getItem(handoff)
      window.sessionStorage.removeItem(handoff)
      const saved = raw && JSON.parse(raw)
      const next = saved?.token === history.state.updateToken && readProfile(saved.profile)
      if (next) {
        store.dispatch(loadProfile(next))
        profileLoaded = true
        started = saved.started === true
        deck.reset(saved.adaptive !== false)
        deck.restoreCard(location.hash, profile, saved.card)
        if (Number.isFinite(saved.offset)) offset = saved.offset
      }
    } catch {
      // A blocked or invalid handoff falls back to normal startup.
    }
  }
  function prepareUpdate() {
    if (
      academy.busy() ||
      course.busy ||
      root.querySelector(
        '[data-update-hold], [data-course-search]:not(:placeholder-shown), :is([data-briefing], [data-course-daily]) details[open]',
      ) ||
      root.querySelector('[data-card][data-panel]:not([data-panel="0"])')
    )
      return false
    if (!profileLoaded) return
    const card = root.querySelector<HTMLElement>('[data-card]')?.dataset.card
    if (
      !root.hidden &&
      ((card && (deck.shown(card) || deck.answer(card) !== undefined)) ||
        location.hash === '#interests' ||
        location.hash.startsWith('#practice=') ||
        root.querySelector(
          '[data-choice][aria-pressed=true], [data-session-choice]:not(:checked), [data-search-place]:not(:placeholder-shown), [data-search-stories]:not(:placeholder-shown)',
        ) ||
        (location.hash === '#browse' && browse.filter))
    )
      return false
    try {
      const token = window.crypto.getRandomValues(new Uint32Array(2)).join('-')
      window.sessionStorage.setItem(
        handoff,
        JSON.stringify({
          token,
          profile,
          started,
          adaptive: deck.adaptive(),
          card,
          offset: root.hidden ? 0 : root.scrollTop,
        }),
      )
      return token
    } catch {
      // Keep the current document if tab-only preferences cannot be carried over.
      return false
    }
  }
  function restore(next: Profile) {
    store.dispatch(loadProfile(next))
    browse.search = browse.filter = ''
    deck.reset()
    started = true
    returns.clear()
    open()
  }
  const names = () => {
    const dictionary = new Map([
      ...labels(),
      ...core.places.map((p) => [p.id, core.name(p)] as const),
    ])
    for (const key of choices.regions) dictionary.set('region-' + key, dictionary.get(key) ?? key)
    return dictionary
  }
  type Survey = ReturnType<typeof interestDraft>
  const bookmark = '[data-bookmarks] a'
  const savedLesson = '[data-saved-lessons] a'
  const lessonHeading = '[data-saved-lessons] h2'
  // These actions can share a destination with another link in the same lesson or course.
  const courseActions = ['[data-activity]', '[data-course-lead]', '[data-next-lesson]']
  const dailyQuestion = () =>
    root.querySelector<HTMLElement>('[data-course-daily]')?.dataset.courseDaily
  const newsCase = () =>
    root.querySelector('.briefing [data-case][aria-pressed=true]')?.getAttribute('data-case')
  const newsQuestions = () =>
    Array.from(root.querySelectorAll<HTMLDetailsElement>('.briefing article details'))
  const unfollowButton = (key: string) => `[data-unfollow="${window.CSS.escape(key)}"]`
  function readingPosition(target: HTMLElement) {
    const readingBlock = target.matches('[data-insight], .feedStage h1')
    const panel = nav.contains(target) ? nav : root
    if (!panel.contains(target)) return
    const row = target.getBoundingClientRect()
    const bounds = panel.getBoundingClientRect()
    const tabs = panel.querySelector('.feedTabs')
    const foot = panel.querySelector('.feedFoot')
    const top = tabs && !tabs.contains(target) ? tabs.getBoundingClientRect().bottom : bounds.top
    const bottom = foot && !foot.contains(target) ? foot.getBoundingClientRect().top : bounds.bottom
    // Keep the start of long questions and evidence below the sticky tabs.
    const end = readingBlock ? row.top + Math.min(row.height, bottom - top) : row.bottom
    return {
      // Scrolling can round a fractional edge to the nearest CSS pixel.
      visible: row.top >= top - 1 && end <= bottom + 1,
      reveal() {
        // Centering includes sheet controls' scroll margins and can clip the
        // control itself. Move only to the measured edge, clear of the footer.
        if (readingBlock || panel === nav || target.closest('.feedSheet'))
          panel.scrollTop += row.top < top ? Math.floor(row.top - top) : Math.ceil(end - bottom)
        else target.scrollIntoView({ block: 'center' })
      },
    }
  }
  function revealIfNeeded(target: HTMLElement) {
    if (target !== document.activeElement) return
    const position = readingPosition(target)
    if (position && !position.visible) position.reveal()
  }
  // Capture the outgoing DOM before popstate rebuilds it, including when there
  // was no link click (Back from a second Home entry, for example).
  function reading(survey?: Survey, focus = document.activeElement) {
    // A pending step can mount an inert neighbour with its own disclosure.
    const content = root.querySelector('[data-card]') ?? root
    const details = content.querySelector<HTMLDetailsElement>('details')
    const story = newsCase()
    const questions = story ? newsQuestions() : undefined
    const controls = [
      'summary',
      '[data-insight]',
      '.feedSource',
      'canvas',
      '[data-save]',
      '[data-share]',
      '[data-feedback]',
      '[data-reveal]',
      '[data-play-time]',
      '[data-next-slide]',
      '[data-prev-slide]',
      '[data-series-start]',
      '[data-add]',
      '[data-submit-load]',
      '[data-lang]',
      '[data-collapse]',
      '[data-skip]',
      '[data-apply]',
      '[data-session-choice]',
      '[data-search-place]',
      '[data-calendar]',
      '[data-browse-filter]',
      '[data-search-stories]',
      '[data-course-search]',
      '[data-mark-lesson]',
      ...courseActions,
      '[data-adapt]',
      '[data-saved-heading]',
      lessonHeading,
      '[data-following-heading]',
      '[data-remove-unavailable="saved"]',
      ...interestLists.map((key) => `[data-remove-unavailable="${key}"]`),
      '[data-unhide]',
      '[data-local-copy]',
      '[data-reset-feed]',
      '[data-compare-picks]',
    ]
    SELF_HOSTED: controls.push(
      '[data-check-account]',
      '.feedToday > button:first-of-type',
      '.feedToday > button:last-of-type',
    )
    const choice = focus?.getAttribute('data-choice')
    const group = focus?.closest('[data-options]')?.getAttribute('data-options')
    if (choice && group)
      controls.push(
        `[data-options="${window.CSS.escape(group)}"] [data-choice="${window.CSS.escape(choice)}"]`,
      )
    const unfollow = focus?.getAttribute('data-unfollow')
    const followIndex = unfollow ? profile.following.indexOf(unfollow) : -1
    const control = unfollow ? unfollowButton(unfollow) : controls.find((s) => focus?.matches(s))
    // Restore local routes, never copy a temporary report URL into a return point.
    const href = focus?.matches('a[href^="#"]') ? focus.getAttribute('href') : undefined
    const pick = focus?.getAttribute('data-pick')
    const savedLink = focus?.matches(savedLesson) ? savedLesson : bookmark
    return {
      survey,
      search: root.querySelector<HTMLInputElement>('[data-course-search]')?.value,
      panel: root.querySelector<HTMLElement>('[data-card]')?.dataset.panel,
      chapter: focus?.getAttribute('data-chapter'),
      browse: root.querySelector('[data-search-stories]') ? { ...browse } : undefined,
      href,
      headerProfile: focus === account,
      inSyllabus: !!focus?.closest('[data-syllabus]'),
      inDaily: !!focus?.closest('[data-course-daily]'),
      browseResult: focus?.matches('[data-results] a'),
      inFinish: !!focus?.closest('.feedFinish'),
      saved: focus?.matches(savedLink)
        ? {
            selector: savedLink,
            index: Array.from(root.querySelectorAll(savedLink)).indexOf(focus),
          }
        : undefined,
      // One dialog can remove several follows. Prefer surviving neighbours in visit order.
      followFallback:
        followIndex < 0
          ? undefined
          : [
              ...profile.following.slice(followIndex + 1),
              ...profile.following.slice(0, followIndex).reverse(),
            ],
      nav: nav.contains(focus),
      // Track explicit destinations even outside the Tab order, but don't undo
      // a deliberate scroll away or reveal a default heading instead.
      visibleControl:
        focus instanceof window.HTMLElement &&
        !!(control || href || pick) &&
        readingPosition(focus)?.visible,
      inDetails: !!focus?.closest('details'),
      control,
      pick,
      related: content.querySelector('[data-related] a')?.getAttribute('href'),
      daily: dailyQuestion(),
      faq: questions
        ? {
            story,
            expanded: questions.map((item) => item.open),
            summary: questions.findIndex((item) => item.querySelector('summary') === focus),
          }
        : undefined,
      expanded: details?.open,
      y: root.scrollTop,
      navY: nav.scrollTop,
    }
  }
  type Brief = { day: string; ids: string[] }
  type ReturnPoint = {
    hash: string
    visual?: () => void
    visit?: symbol
    brief?: Brief
    reading?: ReturnType<typeof reading>
  }
  const returns = new Map<string, ReturnPoint>()
  let remember: (() => void) | undefined
  function entry() {
    const state: unknown = history.state
    return state &&
      typeof state === 'object' &&
      'streamEntry' in state &&
      typeof state.streamEntry === 'string'
      ? state.streamEntry
      : ''
  }
  function track(hash: string, brief?: Brief, survey?: Survey) {
    let key = entry()
    if (returns.get(key)?.hash !== hash) {
      // Only an opaque handle goes in browser history. Reloaded entries must
      // not alias new ones, even on a return to the same hash.
      key = window.crypto.getRandomValues(new Uint32Array(2)).join('-')
      history.replaceState({ streamEntry: key }, '')
    }
    const point: ReturnPoint = { hash, visit: deck.visit(hash), brief }
    if (hash === '#feed') point.visual = course.series.checkpoint(point.visit)
    returns.delete(key)
    returns.set(key, point)
    const oldest = returns.keys().next().value
    if (returns.size > 100 && oldest) returns.delete(oldest)
    remember = () => {
      if (survey || key !== entry()) point.reading = reading(survey)
      // Translation redraws the same visit, unlike advancing to another card.
      // A touch or assistive click need not have focused the language button.
      else if (root.lang !== document.documentElement.lang)
        point.reading = reading(undefined, root.querySelector('[data-lang]'))
    }
  }
  const tabs = () => [
    ['#start', say('Home', 'Beranda')],
    ['#browse', say('Learn', 'Belajar')],
    ['#home', say('World', 'Dunia')],
  ]
  let menuKey = ''
  function menu(section: string) {
    store.dispatch(navigation.actions.visit(section))
    store.dispatch(preferences.actions.language(document.documentElement.lang))
    const { collapsed, section: current } = store.getState().navigation
    const key = `${current}:${document.documentElement.lang}:${collapsed}`
    if (key === menuKey) return
    menuKey = key
    nav.lang = account.lang = document.documentElement.lang
    account.setAttribute('aria-label', say('You', 'Kamu'))
    if (current === '#you') account.setAttribute('aria-current', 'page')
    else account.removeAttribute('aria-current')
    nav.setAttribute('aria-label', say('Main navigation', 'Navigasi utama'))
    const action = collapsed
      ? say('Expand menu', 'Perluas menu')
      : say('Collapse menu', 'Ciutkan menu')
    nav.innerHTML =
      `<button data-collapse aria-label="${action}" aria-expanded="${!collapsed}">${icon('M4 6h16M4 12h16M4 18h16')}</button>` +
      tabs()
        .map(
          ([href, text], i) =>
            `<a id="stream-${href.slice(1)}" href="${href}" aria-label="${text}" ${current === href ? 'aria-current="page"' : ''}>${icon(icons[i])}<span>${text}</span></a>`,
        )
        .join('')
    nav.querySelector('button')?.addEventListener('click', () => {
      store.dispatch(navigation.actions.toggle())
      document.body.classList.toggle('streamCompact', store.getState().navigation.collapsed)
      menu(current)
      nav.querySelector('button')?.focus()
    })
  }
  function showProfile(survey: Survey, apply: boolean) {
    if (apply) store.dispatch(loadProfile({ ...profile, ...survey.choices }))
    // A direct reading can precede onboarding. Only changing adaptation clears it.
    if ((apply || location.hash !== '#interests') && survey.adaptive !== deck.adaptive()) {
      deck.reset(survey.adaptive)
      // Pausing story personalization forgets answers, not the dashboard's return link.
      for (const [k, v] of returns) if (v.hash !== '#start') returns.delete(k)
    } else if (apply) deck.restart('#feed')
    returns.delete(entry())
    started = true
    if (location.hash !== '#feed') history.replaceState(null, '', '#feed')
    open()
  }
  function sheet(title: string, html: string) {
    root.innerHTML = `<div class="feedSheet"><div class="feedLine"><a class="feedBrand" href="#home" aria-label="Worlens"><span>Worlens</span></a><button data-lang>${say('ID', 'EN')}</button></div>${title ? `<h1 tabindex="-1">${title}</h1>` : ''}${html}</div>`
  }
  let cleanup: (() => void) | undefined
  function isStream(hash: string) {
    return (
      academyRoute(hash) ||
      learningRoute(hash) ||
      ['#feed', '#following', '#interests', '#browse', '#you', '#brief', '#practice'].includes(
        hash,
      ) ||
      isReadRoute(hash)
    )
  }
  let lastHash = ''
  // Map history belongs to the atlas, not the stream's reading entries.
  // Keep the last map's short-window rail independent of the intervening sheet.
  let atlasRail: { hash: string; top: number } | undefined
  function open() {
    remember?.()
    remember = undefined
    cleanup?.()
    cleanup = undefined
    if (!location.hash && document.body.dataset.start === 'feed')
      history.replaceState(null, '', '#start')
    const hash = location.hash
    const navigating = lastHash !== hash
    const newHome = hash === '#feed' && navigating
    lastHash = hash
    course.leave(hash)
    const active = isStream(hash)
    if (active && !profileLoaded) {
      profileLoaded = true
      const copy = loadCopy()
      if (copy) {
        store.dispatch(loadProfile(copy))
        started = true
      }
    }
    document.body.classList.toggle('inStream', active)
    root.hidden = !active
    nav.hidden = false
    root.replaceChildren()
    if (course.current().active) started = true
    const surveying = hash === '#interests' || (hash === '#feed' && !started)
    if (!active) {
      if (atlasRail?.hash === hash) nav.scrollTop = atlasRail.top
      remember = () => {
        atlasRail = { hash, top: nav.scrollTop }
      }
      const language = document.getElementById('language')
      if (language && language.nextElementSibling !== account) language.after(account)
      return false
    }
    menu(
      hash === '#interests' || hash === '#you'
        ? '#you'
        : hash.startsWith('#practice') ||
            learningRoute(hash) ||
            hash === '#browse' ||
            (academyRoute(hash) && hash !== '#start' && hash !== '#news')
          ? '#browse'
          : '#start',
    )
    root.lang = document.documentElement.lang
    const saved = returns.get(entry())
    let brief: Brief | undefined
    if (hash === '#brief') {
      const day = utcDay()
      // A reveal can reorder the whole catalog. Keep this visit's surviving
      // links first, filling gaps from today's eligible ranking only.
      const ranked = new Set(deck.order(profile).map((card) => card.id))
      const kept =
        saved?.brief?.day === day ? saved.brief.ids.filter((id) => ranked.delete(id)) : []
      brief = { day, ids: [...kept, ...ranked].slice(0, 3) }
    }
    const memory =
      saved?.hash === hash &&
      saved.reading &&
      !!saved.reading.survey === surveying &&
      saved.brief?.day === brief?.day &&
      (!saved.visit || deck.resume(hash, profile, saved.visit))
        ? saved.reading
        : undefined
    if (navigating && (memory?.panel !== undefined || hash.startsWith('#read=')))
      deck.setPanel(hash, Number(memory?.panel ?? 0))
    if (newHome) course.series.arrive(memory ? saved?.visual : undefined)
    const survey = surveying
      ? (memory?.survey ?? interestDraft(profile, deck.adaptive()))
      : undefined
    if (survey) {
      // Keep independent drafts, but never reintroduce unavailable IDs that
      // the reader explicitly removed and applied in a newer survey.
      if (memory?.survey) {
        for (const key of interestLists)
          survey.choices[key] = survey.choices[key].filter(
            (id) => choices[key].includes(id) || profile[key].includes(id),
          )
      }
      nav.hidden = true
      mountInterests(root, hash === '#interests', choices, names(), survey, (apply) =>
        showProfile(survey, apply),
      )
      if (
        hash === '#feed' &&
        course.current().placement === null &&
        !Object.keys(course.current().cases).length
      )
        root
          .querySelector('.feedSheet h1')
          ?.insertAdjacentHTML(
            'afterend',
            `<a data-series-start href="#feed">${say('Visual stories · The routes we rely on', 'Cerita visual · Jalur yang kita andalkan')} →</a><a data-placement href="#placement">${say('Find my level · 5 questions', 'Cek levelku · 5 pertanyaan')} →</a>`,
          )
    } else if (academyRoute(hash)) {
      sheet('', '<div data-academy></div>')
      const panel = root.querySelector<HTMLElement>('[data-academy]')!
      panel.parentElement!.classList.add('academy')
      cleanup = academy.mount(panel, hash, profile, memory?.search)
    } else if (learningRoute(hash)) {
      course.display(hash, sheet, deck.adaptive())
      if (location.hash !== hash) return true
      root.querySelector('.learnActions a[href="#feed"]')?.addEventListener('click', () => {
        started = true
      })
    } else if (hash === '#browse') {
      if (memory?.browse) Object.assign(browse, memory.browse)
      const find = say('Search countries, topics or stories', 'Cari negara, topik, atau cerita')
      sheet(
        say('Learn', 'Belajar'),
        `<div class="shelfSearch"><input type="search" data-search-stories aria-label="${find}" placeholder="${say('Search places and stories', 'Cari wilayah dan cerita')}"></div>
        <section data-shelf></section><section data-results></section>`,
      )
      root.querySelector('.feedSheet')?.classList.add('academy', 'learningShelf')
      cleanup = mountBrowse(root, core, names(), browse, academy.due)
    } else if (hash === '#practice') {
      const questions = cards.filter((c) => !c.field && scene(c, 0).verdict)
      const exercises = cards.filter((c) => c.field)
      sheet(
        say('Practice', 'Latihan'),
        `<div data-course-review></div><div class="feedList"><a href="#curriculum">${say('Geopolitics · 30 levels', 'Geopolitik · 30 level')} →</a><a href="#play">${say('Daily challenge and games', 'Tantangan harian dan permainan')} →</a><a href="#simulation">${say('Oil supply simulation', 'Simulasi pasokan minyak')} →</a><a href="#progress">${say('Geopolitics · Check your level', 'Geopolitik · Cek levelmu')} →</a></div><h2>${say('Atlas exercises', 'Latihan atlas')} · ${exercises.length}</h2><div class="feedList">${exerciseLinks(
          exercises.map((c) => c.id),
          core.esc,
        )}</div><h2>${say('Story questions', 'Pertanyaan cerita')}</h2><div class="feedList">${questions.map((c) => `<a href="#practice=${c.id}">${core.esc(scene(c, undefined).prompt)}<small>${c.year}</small></a>`).join('')}</div>`,
      )
      const review = root.querySelector<HTMLElement>('[data-course-review]')!
      review.parentElement!.classList.add('academy')
      cleanup = academy.review(review)
    } else if (brief) {
      const { day, ids } = brief
      sheet(
        briefTitle(),
        `<p class="feedLabel">${day} UTC</p><p>${say('Historical data · Today’s reading list', 'Data historis · Bacaan hari ini')}</p><div data-brief class="feedList">${
          cardLinks(ids, core.esc, profile) ||
          say('No eligible stories.', 'Tidak ada cerita yang sesuai.')
        }</div><section data-updates></section>${dailyStudy(day, profile.hidden, core.esc)}`,
      )
      root.querySelector('[data-calendar]')?.addEventListener('click', downloadReminder)
      SELF_HOSTED: if (location.protocol !== 'file:') {
        if (document.body.hasAttribute('data-news')) {
          const news = document.createElement('section')
          news.dataset.headlines = ''
          root.querySelector('.feedSheet h1')?.after(news)
          cleanup = mountNews(news)
        }
        const updates = root.querySelector<HTMLElement>('[data-updates]')
        if (updates) {
          const stopNews = cleanup
          const stopUpdates = mountToday(
            updates,
            isIndonesian() ? 'id' : 'en',
            profile.following.filter((k) => /^[A-Z]{3}$/.test(k)),
            new Map(core.places.map((p) => [p.id, core.name(p)])),
          )
          cleanup = () => {
            stopNews?.()
            stopUpdates()
          }
        }
      }
    } else if (hash === '#you') {
      sheet(say('You', 'Kamu'), '')
      const sheetBody = root.querySelector<HTMLElement>('.feedSheet')
      if (!sheetBody) throw Error('Missing personal space')
      const dictionary = names()
      const interests: string[] = []
      let missing = 0
      for (const key of interestLists) {
        for (const id of profile[key]) {
          if (choices[key].includes(id)) interests.push(dictionary.get(id) ?? id)
          else missing++
        }
      }
      if (profile.level) interests.push(dictionary.get(profile.level) ?? profile.level)
      if (missing)
        interests.push(`${say('Unavailable interests', 'Minat tidak tersedia')} (${missing})`)
      const preferences = interests.join(' · ') || say('Global mix', 'Seluruh dunia')
      mountLibrary(
        sheetBody,
        profile,
        dictionary,
        deck,
        core.esc,
        icon,
        preferences,
        restore,
        open,
        () => {
          deck.changeMode()
          returns.clear()
        },
      )
      sheetBody.querySelector('.feedLibrary')?.insertAdjacentHTML('beforebegin', course.summary())
      SELF_HOSTED: if (location.protocol !== 'file:')
        cleanup = mountAccount(sheetBody, profile, restore)
      const stopAccount = cleanup
      const stopSettings = academy.settings(sheetBody)
      cleanup = () => {
        stopSettings()
        stopAccount?.()
      }
    } else {
      cleanup = mountSlide({
        course,
        root,
        profile,
        names: names(),
        core,
        d3,
        deck,
        continueFeed() {
          started = true
          location.hash = '#feed'
        },
        render: open,
        revealIfNeeded,
        icon,
        preferredRelated: memory?.related ? readId(memory.related) : undefined,
      })
    }
    if (survey) {
      for (const shortcut of root.querySelectorAll<HTMLAnchorElement>(
        '[data-series-start],[data-placement]',
      )) {
        shortcut.addEventListener('click', (event) => {
          if (!localLink(event)) return
          const consent = root.querySelector<HTMLInputElement>('[data-session-choice]')
          if (consent && consent.checked !== deck.adaptive()) deck.reset(consent.checked)
        })
      }
    }
    for (const link of root.querySelectorAll<HTMLAnchorElement>('[data-chapter]')) {
      link.addEventListener('click', (event) => {
        if (!localLink(event)) return
        started = true
        course.series.start(deck.adaptive(), Number(link.dataset.chapter) - 1)
      })
    }
    root
      .querySelector<HTMLAnchorElement>('[data-series-start]')
      ?.addEventListener('click', (event) => {
        if (!localLink(event)) return
        started = true
        course.series.start(deck.adaptive())
        if (location.hash === '#feed') {
          event.preventDefault()
          open()
        }
      })
    const brand = document.querySelector('#brand svg')
    if (brand) root.querySelector('.feedLine strong,.feedBrand')?.prepend(brand.cloneNode(true))
    const language = root.querySelector('[data-lang]')
    if (!survey) language?.after(account)
    language?.addEventListener('click', () => {
      document.getElementById('language')?.click()
      open()
    })
    track(hash, brief, survey)
    let target: HTMLElement | null | undefined
    let revealTarget = memory?.visibleControl
    let scroll = offset
    offset = 0
    if (memory) {
      const scope = memory.nav ? nav : root
      if (memory.control && courseActions.includes(memory.control))
        target = root.querySelector<HTMLElement>(memory.control)
      else if (memory.chapter)
        target = root.querySelector<HTMLElement>(`[data-chapter="${memory.chapter}"]`)
      else if (memory.href)
        target = Array.from(scope.querySelectorAll('a')).find(
          (a) =>
            a.getAttribute('href') === memory.href &&
            // The empty archive also links to the profile to restore stories.
            (a === account) === memory.headerProfile &&
            // Continue can start pointing at the row just opened.
            !!a.closest('[data-syllabus]') === memory.inSyllabus &&
            // Mastery guidance can recommend the same lesson as daily feedback.
            !!a.closest('[data-course-daily]') === memory.inDaily &&
            !!a.closest('details') === memory.inDetails &&
            // Find stories and Only one match both point to Discover.
            !!a.closest('.feedFinish') === memory.inFinish,
        )
      else if (memory.control) {
        target = scope.querySelector<HTMLElement>(memory.control)
        // The desktop menu toggle may now be hidden on a narrow screen.
        if (memory.nav && !target?.getClientRects().length) target = null
        // An earlier You visit can exhaust either action. Stay in its section
        // and only correct the offset if the outgoing control was in view.
        if (!target && memory.control === '[data-unhide]')
          target = root.querySelector<HTMLButtonElement>('[data-adapt]')
        if (!target && memory.control === '[data-remove-unavailable="saved"]')
          target =
            root.querySelector<HTMLAnchorElement>(bookmark) ??
            root.querySelector<HTMLElement>('[data-saved-heading]')
      } else if (memory.pick)
        target = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-pick]')).find(
          (b) => b.dataset.pick === memory.pick,
        )
      else target = root.querySelector('h1')
      // Following can lose a starter, the whole empty state or the singleton link.
      // Keep the original visibility check so a deliberate scroll away still wins.
      if (!target && hash === '#following' && !memory.nav) target = root.querySelector('h1')
      if (!target && memory.followFallback) {
        const remaining = new Set(profile.following)
        const next = memory.followFallback.find((key) => remaining.has(key)) ?? profile.following[0]
        target = root.querySelector<HTMLElement>(
          next ? unfollowButton(next) : '[data-following-heading]',
        )
      }
      // Unsaving leaves the next bookmark in its slot, or the previous at the end.
      if (!target && memory.saved) {
        const { selector, index } = memory.saved
        const links = Array.from(root.querySelectorAll<HTMLAnchorElement>(selector))
        const heading = selector === savedLesson ? lessonHeading : '[data-saved-heading]'
        target = links[index] ?? links.at(-1) ?? root.querySelector(heading)
        revealTarget = true
      }
      // Hiding a story can remove a ranked link or the entire paired lesson.
      if (!target && brief && !memory.nav) {
        target = root.querySelector('h1')
        revealTarget = true
      }
      // A filter by localized name may no longer match after a language switch.
      if (!target && (survey || memory.browseResult)) {
        target = root.querySelector<HTMLInputElement>(
          survey ? '[data-search-place]' : '[data-search-stories]',
        )
        revealTarget = true
      }
      // Losing focus on resize doesn't invalidate the reading. Replacing a hidden
      // Related story does: never transfer its open state or offset to another link.
      const details = root.querySelector<HTMLDetailsElement>('details')
      if (memory.daily !== undefined && memory.daily !== dailyQuestion()) {
        // Practice visits share one round. Another visit may have advanced it.
        if (target?.closest('[data-course-daily]')) target = null
      } else if (memory.faq) {
        // The daily pick can change or the reader can hide a case while away.
        const { story, expanded, summary } = memory.faq
        if (newsCase() === story) {
          newsQuestions().forEach((item, i) => {
            if (expanded[i] !== undefined) item.open = expanded[i]
            if (i === summary) target = item.querySelector('summary')
          })
          scroll = memory.y
        } else if (target?.closest('.briefing article')) target = null
      } else if (
        !memory.related ||
        details?.querySelector('a')?.getAttribute('href') === memory.related
      ) {
        if (details && memory.expanded !== undefined) details.open = memory.expanded
        scroll = memory.y
      }
    }
    if (target?.matches(lessonHeading)) target.tabIndex = -1
    ;(target ?? root.querySelector<HTMLElement>('h1'))?.focus({ preventScroll: true })
    root.scrollTop = scroll
    if (memory && !nav.hidden) nav.scrollTop = memory.navY
    // A resize or list change can put the restored control beyond either edge.
    if (revealTarget && target) revealIfNeeded(target)
    return true
  }
  function localLink(e: MouseEvent) {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
      return
    if (!(e.target instanceof window.Element)) return
    const link = e.target.closest('a[href^="#"]:not([download])')
    if (
      link instanceof window.HTMLAnchorElement &&
      (!link.target || link.target.toLowerCase() === '_self')
    )
      return link
  }
  // Some activations (including assistive clicks) don't give the link focus.
  function focusLink(e: MouseEvent) {
    localLink(e)?.focus({ preventScroll: true })
  }
  root.addEventListener('click', (e) => {
    e.stopPropagation()
    focusLink(e)
  })
  nav.addEventListener('click', focusLink)
  return {
    store,
    open,
    prepareUpdate,
    get active() {
      return !root.hidden
    },
    atlasExit(e: MouseEvent) {
      const link = localLink(e)
      if (!link || link.hash === location.hash) return
      // Global Globe uses native fragment navigation too, but #home is an atlas route.
      if (link.hash === '#home' && nav.contains(link)) return link.id
      if (root.hidden && isStream(link.hash)) return link.closest('#modal') ? 'utilities' : link.id
    },
    atlasMenu(section: AtlasSection, classMode: string) {
      if (section === 'library') return menu('#you')
      menu(section || classMode === '#classroom' ? '#browse' : '#home')
    },
  }
}
