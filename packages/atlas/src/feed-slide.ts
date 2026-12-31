import { featureFor, refineryExample, yanbuDiagram } from './editorial.ts'
import { chart, panels } from './reading-panels.ts'
import { slideNav } from './level-story.ts'
import { subject } from '../../domain/src/progression.ts'
import type { createLearning } from './learning.ts'
import { storyDepth } from './learning-copy.ts'
import { ranks } from './geopolitics.ts'
import { mountMap, type StreamCore } from './feed-map.ts'
export type { StreamCore } from './feed-map.ts'
import { bindMotion } from './feed-motion.ts'
import { evidenceQuestion, scene, storyScene, storyTitle } from './feed-scenes.ts'
import { say } from './locale.ts'
import { limitMessage, toggleItem, type Profile, type Labels } from './feed-profile.ts'
import type { FeedCard } from './feed-catalog.ts'
import { byCard, choices, readId, type Deck } from './feed-deck.ts'
import type { AtlasSnapshot } from './atlas-types.ts'
export function briefTitle() {
  SELF_HOSTED: if (document.body.hasAttribute('data-news')) return say('News', 'Berita')
  return say('Today', 'Hari ini')
}
export function isReadRoute(hash: string) {
  return hash.startsWith('#read=') || hash.startsWith('#practice=')
}
export function cardTitle(c: FeedCard) {
  return storyTitle(c)
}
export function cardPeriod(c: FeedCard) {
  return c.id === 'hormuz-week' ? 'Jan–Jun 2025' : c.year
}
function explanation(reason: string) {
  const reasons = new Map([
    ['interest', say('Matches your chosen topics.', 'Sesuai topik pilihanmu.')],
    ['place', say('Matches a place you chose.', 'Sesuai wilayah pilihanmu.')],
    ['following', say('You follow this place or topic.', 'Kamu mengikuti wilayah atau topik ini.')],
    ['related', say('Connected to your recent interests.', 'Terkait dengan minat terbarumu.')],
    ['format', say('Matches how you like to learn.', 'Sesuai cara belajarmu.')],
    ['review', say('Revisit a familiar subject.', 'Ulas kembali topik yang dikenal.')],
    ['link', say('You opened this story directly.', 'Kamu membuka cerita ini langsung.')],
  ])
  return (
    reasons.get(reason) ??
    say('A different subject from the daily mix.', 'Topik lain dari pilihan harian.')
  )
}
interface SlideContext {
  course: ReturnType<typeof createLearning>
  root: HTMLElement
  profile: Profile
  names: Labels
  core: StreamCore
  d3: AtlasSnapshot['d3']
  deck: Deck
  preferredRelated?: string
  continueFeed: () => void
  render: () => void
  revealIfNeeded: (target: HTMLElement) => void
  icon: (path: string) => string
}
export function mountSlide({
  course,
  root,
  profile,
  names,
  core,
  d3,
  deck,
  preferredRelated,
  continueFeed,
  render,
  revealIfNeeded,
  icon,
}: SlideContext) {
  const practice = location.hash.startsWith('#practice=')
  const key = (id: string, quiz = practice) => (quiz ? 'practice:' + id : id)
  const present = (c: FeedCard, index?: number, quiz = practice) =>
    quiz ? { ...scene(c, index), lede: '' } : storyScene(c, index)
  const hash = location.hash,
    following = hash === '#following',
    single = isReadRoute(hash)
  // An empty story link must not start a ranked feed.
  const choice = single && !readId(hash) ? undefined : deck.current(hash, profile),
    card = choice && byCard.get(choice.id),
    visit = deck.visit(hash)
  const { esc } = core
  const series =
    hash === '#feed'
      ? course.series.enter(visit, deck.adaptive(), profile.hidden.includes('hormuz-week'))
      : undefined
  const index = series?.index
  const progress = course.current()
  const learning = !practice && progress.active && deck.adaptive()
  const tabs = `<div class="feedTabs"><a class="feedBrand" href="#home" aria-label="Worlens"><span>Worlens</span></a><a href="#feed" ${!following && !single ? 'aria-current="page"' : ''}>${say('For You', 'Untukmu')}</a><a href="#following" ${following ? 'aria-current="page"' : ''}>${say('Following', 'Mengikuti')}</a><a href="#brief">${briefTitle()}</a><button data-lang>${say('ID', 'EN')}</button></div>`
  root.innerHTML = `<div class="feedStage">${tabs}<div class="feedFrame"></div></div>`
  const box = root.querySelector<HTMLElement>('.feedFrame')
  if (!box) throw Error('Missing story')
  if (single && !card) {
    box.innerHTML = `<div class="feedFinish"><h1 tabindex="-1">${say('This story is unavailable', 'Cerita ini tidak tersedia')}</h1><a href="#browse">${say('Discover other stories', 'Temukan cerita lain')} →</a></div>`
    return
  }
  if ((!choice || !card) && index === undefined) {
    const practiceOnly =
      following &&
      profile.following.some(
        (key) =>
          /^[A-Z]{3}$/.test(key) &&
          !choices.countries.includes(key) &&
          Array.from(byCard.values()).some((c) => c.countries.includes(key)),
      )
    const start = following && !profile.following.length
    box.innerHTML = `<div class="feedFinish"><h1 tabindex="-1">${practiceOnly ? say('No matching stories', 'Belum ada cerita yang cocok') : start ? say('Follow a topic to start', 'Ikuti topik untuk mulai') : say('You’re caught up', 'Semua sudah dibaca')}</h1><a href="#browse">${say('Find stories', 'Cari cerita')} →</a><a href="#you">${say('Your interests', 'Minatmu')}</a></div>`
    if (practiceOnly)
      box
        .querySelector('h1')
        ?.insertAdjacentHTML(
          'afterend',
          `<a href="#practice">${say('Find these countries in Practice', 'Cari negara ini di Latihan')} →</a>`,
        )
    if (start || practiceOnly) {
      const available = new Set(
        Array.from(byCard.values())
          .filter((c) => !c.field && !profile.hidden.includes(c.id))
          .flatMap((c) => c.topics),
      )
      const options = document.createElement('div')
      options.dataset.options = 'topics'
      for (const topic of choices.topics) {
        if (!available.has(topic)) continue
        const button = document.createElement('button')
        const name = names.get(topic) ?? topic
        button.textContent = `${say('Follow', 'Ikuti')} ${name}`
        button.dataset.choice = topic
        button.onclick = () => {
          if (
            !button.isConnected ||
            profile.following.includes(topic) ||
            !toggleItem(profile, 'following', topic, button)
          )
            return
          deck.refreshFollows(profile)
          root.scrollTop = 0
          render()
        }
        options.append(button)
      }
      if (options.childElementCount) {
        const hint = document.createElement('p')
        hint.textContent = say(
          'Choose a topic for this tab. Use ••• on a story to follow places too.',
          'Pilih topik untuk tab ini. Buka ••• pada cerita untuk mengikuti wilayah juga.',
        )
        box.querySelector('h1')?.after(hint, options)
      }
    }
    return
  }
  const id = card?.id ?? ''
  const label = (key: string) => esc(names.get(key) ?? key)
  const feedbackLabel = say('Why this story?', 'Mengapa cerita ini?')
  function period(c: FeedCard, frame: ReturnType<typeof scene>, selection: number | undefined) {
    if (!frame.play) return cardPeriod(c)
    return selection === undefined
      ? `${frame.choices[0]}–${frame.choices.at(-1)}`
      : frame.choices[selection]
  }
  const button = (key: string, title: string, path: string, attrs = '', content = '') =>
    `<button data-${key} aria-label="${title}" title="${title}" ${attrs}>${icon(path)}${content}</button>`
  function updateRelated(page: HTMLElement, { id, countries, topics }: FeedCard) {
    const notes = page.querySelector('.feedNotes')
    if (!notes) return
    const suggestions = deck
      .order(profile, following)
      .map((row) => byCard.get(row.id))
      .filter(
        (c) =>
          c &&
          c.id !== id &&
          (c.countries.some((k) => countries.includes(k)) ||
            c.topics.some((k) => topics.includes(k))),
      )
    const related = suggestions.find((c) => c?.id === preferredRelated) ?? suggestions[0]
    let suggestion = notes.querySelector<HTMLDetailsElement>('[data-related]')
    if (!related) return suggestion?.remove()
    // A follow edit need not replace a link the reader has already focused.
    if (suggestion?.querySelector('a')?.hash === '#read=' + related.id) return
    if (!suggestion) {
      suggestion = document.createElement('details')
      suggestion.dataset.related = ''
      suggestion.open = window.matchMedia('(min-width: 941px)').matches
      notes.append(suggestion)
    }
    suggestion.innerHTML = `<summary>${say('Related story', 'Cerita terkait')}</summary><a href="#read=${esc(related.id)}">${esc(cardTitle(related))} →</a>`
  }
  // Once the evidence is visible, retain the verdict or distinct scenario
  // instead of printing the same sourced paragraph twice.
  function outcomeText(
    c: FeedCard,
    frame: ReturnType<typeof scene>,
    selection: number | undefined,
    surface: 'card' | 'map' = 'card',
    details = deck.shown(key(c.id)),
  ) {
    const { result } = frame
    if (selection === undefined || !details) return result
    if (frame.verdict) return frame.verdict
    // The map description already includes the choice before the verdict.
    if (result === say(...c.insight))
      return surface === 'map' ? '' : `${say('Selected', 'Pilihan')}: ${frame.choices[selection]}`
    return result
  }
  function build(
    c: FeedCard | undefined,
    preview = false,
    lesson?: number,
    chapter?: number,
    token?: symbol,
  ) {
    if (lesson !== undefined) {
      const page = course.series.draw(
        lesson,
        preview,
        core,
        d3,
        render,
        (direction) => step(direction),
        chapter,
      )
      box?.append(page)
      return { page, map: null, hidden: false }
    }
    if (!c) {
      // The last lesson can lead to the empty feed when all stories are hidden.
      const page = document.createElement('article')
      page.className = 'feedScene'
      page.inert = true
      page.dataset.preview = 'empty'
      page.innerHTML = `<div class="feedFinish">${say('You’re caught up', 'Semua sudah dibaca')}</div>`
      box?.append(page)
      return { page, map: null, hidden: false }
    }
    const { id, topics, countries, insight, source, url, story } = c
    const quiz = practice && !preview
    const feature = quiz ? undefined : featureFor(id)
    const answerKey = key(id, quiz)
    const details = deck.shown(answerKey)
    const selection =
      deck.answer(answerKey) ??
      (quiz ? undefined : id === 'hormuz-week' ? 2 : id === 'indonesia-nickel' ? 0 : undefined)
    const frame = present(c, selection, quiz)
    const hidden = !!frame.secret && selection === undefined && !details
    const openLabel = say('Open in Globe', 'Buka di Globe')
    const text = quiz ? say(...insight) : say(...insight).replace(/^(?:Yes|No|Ya|Tidak)\. /, '')
    const question = quiz && details && evidenceQuestion(c, frame.prompt)
    const evidence = question
      ? `<strong id="question-${esc(id)}">${esc(question)}</strong>
        <div data-insight tabindex="-1" role="group" aria-labelledby="question-${esc(id)}" aria-describedby="answer-${esc(id)}"><span id="answer-${esc(id)}">${esc(text)}</span></div>`
      : `<p data-insight tabindex="-1">${esc(text)}</p>`
    const page = document.createElement('article')
    if (preview) {
      page.dataset.preview = id
      page.inert = true
      page.setAttribute('aria-hidden', 'true')
    } else {
      page.dataset.card = id
      page.dataset.position = String(deck.position(hash))
    }
    const colors: Readonly<Record<string, string>> = {
      energy: '#ffbe81',
      climate: '#98e8b0',
      security: '#ffc596',
      technology: '#9ad2ff',
      population: '#8de5e7',
      geography: '#a7f3b4',
      history: '#ebc697',
    }
    const color = colors[topics[0]] ?? '#ffcf74'
    page.style.setProperty('--accent', color)
    page.className = 'feedScene' + (details ? ' isRevealed' : '')
    const places = hidden
      ? say('Mystery country', 'Negara misteri')
      : countries.map(label).join(' · ')
    const depth = learning ? storyDepth(c, progress, frame.delayDays) : undefined
    const credit =
      (hidden ? say('Source: ', 'Sumber: ') : places + ' · ') + esc(source.split(' · ')[0])
    const play = say('Play through time', 'Putar linimasa')
    page.innerHTML = `<div class="feedVisual"><div class="feedPlanet"><canvas tabindex="0" role="img" aria-label="${places} · ${say('Drag horizontally or use left and right arrows to rotate. Home resets.', 'Geser mendatar atau gunakan panah kiri dan kanan untuk memutar. Home mengatur ulang.')}"></canvas></div>
    <span class="feedHint" aria-hidden="true">${say('Drag to rotate', 'Geser untuk memutar')}</span></div>
    <div class="feedEvidence"><div class="feedMeta">${esc(frame.label)} · ${esc(period(c, frame, selection))}</div>
    <h1 tabindex="-1">${esc(depth?.title ?? frame.prompt)}</h1>
    ${quiz ? '' : `<p data-story-lede>${esc(frame.lede)}</p>`}
    ${depth ? `<p class="learnHint">${esc(depth.hint)}</p>` : ''}
    <div class="feedPicks${frame.play || !quiz ? ' feedPeriods' : ''}">${frame.choices.map((name, n) => `<button data-pick="${n}" aria-pressed="${n === selection}">${esc(name)}</button>`).join('')}${frame.play ? button('play-time', play, 'M6 4l13 8L6 20z') : ''}</div>
    <div data-gap>${esc(frame.gap ?? '')}</div>
    <div data-outcome aria-live="polite">${esc(outcomeText(c, frame, selection, 'card', details))}</div>
    <div class="feedTools">${button('reveal', say('Evidence and sources', 'Penjelasan dan sumber'), 'M12 11v6M12 7h.01M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Z', `aria-expanded="${details}" aria-describedby="source-${esc(id)}"`, `<span class="feedPlaces" id="source-${esc(id)}">${credit}</span>`)}${button('save', say('Save', 'Simpan'), 'M5 3h14v18l-7-5-7 5Z', `aria-pressed="${profile.saved.includes(id)}"`)}${button('share', say('Share', 'Bagikan'), 'M12 16V2M5 9L12 2L19 9M3 14V21H21V14')}${button('feedback', feedbackLabel, 'M5 12h.2M12 12h.2M19 12h.2', 'aria-haspopup="dialog"')}</div>
    <div role="status" data-notice></div>
    ${learning ? `<a class="learnRank" href="#progress">${say(...ranks[progress.rank])} · ${say('Your progress', 'Kemajuanmu')} →</a>` : ''}
    ${
      details
        ? `<div class="feedNotes">${evidence}
      <a class="feedSource" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(source)} ↗</a>
      <a data-globe-link href="${esc(c.hash)}">${openLabel} →</a>
      ${!quiz && single ? `<a data-related-case href="#check">${feature ? say('Try a related case', 'Coba kasus terkait') : say('General practice', 'Latihan umum')} →</a>` : ''}
      ${story ? `<a data-story-link href="${esc(story)}">${say('Try the story', 'Coba cerita')} →</a>` : ''}</div>`
        : ''
    }</div>`
    if (!quiz) {
      const n = preview && !token ? 0 : deck.panel(hash, token)
      page.dataset.panel = String(n)
      const visual = page.querySelector<HTMLElement>('.feedVisual')!
      if (n === 0) {
        visual.insertAdjacentHTML(
          'afterbegin',
          `<button class="slideStart" data-next-slide aria-label="${say('Next slide', 'Slide berikutnya')}"><span data-slide-count>1 / 3</span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 5 7 7-7 7"/></svg></button>`,
        )
      } else {
        const panel = panels(
          c,
          say('en' as const, 'id' as const),
          frame,
          (key) => names.get(key) ?? key,
        )[n - 1]
        page.classList.add('visualStory')
        visual.classList.add('lessonArt')
        const closing = n === 2 ? feature : undefined
        const graphic = closing?.graphic
        visual.innerHTML =
          graphic === 'yanbu'
            ? yanbuDiagram()
            : chart(
                graphic
                  ? graphic.map(([label, text, value]) => ({
                      label: say(...label),
                      text: say(...text),
                      value,
                    }))
                  : panel.rows,
                esc,
              )
        if (feature) {
          panel.heading = say(...(closing?.ending ?? feature.heading))
          panel.body = say(...(closing?.payoff ?? feature.body))
          // Use the selection and localized calculation already shown on the map.
          if (selection !== undefined && (id === 'indonesia-nickel' || id === 'hormuz-week')) {
            const choice = frame.choices[selection]
            if (!closing) {
              panel.heading += ' · ' + choice
              panel.body += ' ' + frame.result
            } else if (frame.delayDays) {
              panel.body += ' ' + refineryExample(frame.delayDays)
            }
          }
        }
        // A replay can open onto a single-year comparison instead of the full timeline.
        const showsTimeline =
          frame.play &&
          panel.rows[0]?.label === frame.choices[0] &&
          panel.rows.at(-1)?.label === frame.choices.at(-1)
        page.querySelector('.feedMeta')!.textContent = closing
          ? say(...closing.context)
          : feature
            ? say(...feature.measure) +
              ' · ' +
              (showsTimeline ? period(c, frame, undefined) : cardPeriod(c))
            : cardPeriod(c) + ' · ' + countries.map((k) => names.get(k) ?? k).join(' · ')
        page.querySelector('h1')!.textContent = panel.heading
        const body = page.querySelector('[data-story-lede]')!
        body.textContent = panel.body
        for (const el of page.querySelectorAll('.learnHint,.feedPicks,[data-gap],[data-outcome]'))
          el.remove()
        body.insertAdjacentHTML('afterend', slideNav(n))
        if (closing)
          body.insertAdjacentHTML(
            'afterend',
            `<a data-context-source target="_blank" rel="noopener noreferrer" href="${esc(closing.url)}">${say('Source', 'Sumber')} · ${esc(closing.source)} ↗</a>`,
          )
      }
      if (!preview) {
        page.querySelector('[data-next-slide]')?.addEventListener('click', () => turn(1))
        page.querySelector('[data-prev-slide]')?.addEventListener('click', () => turn(-1))
      }
    }
    box?.append(page)
    if (details) updateRelated(page, c)
    const canvas = page.querySelector('canvas')
    const map =
      canvas &&
      mountMap(canvas, core, d3, c, view(c, frame, selection, hidden, details), () =>
        deck.record(id, 'open'),
      )
    return { page, map, hidden }
  }
  function view(
    c: FeedCard,
    frame: ReturnType<typeof scene>,
    selection: number | undefined,
    secret: boolean,
    details = deck.shown(key(c.id)),
  ) {
    const level = frame.play ? frame.readings?.[0].share : undefined
    let tag: string | undefined
    const choice = selection === undefined ? '' : frame.choices[selection]
    if (c.id === 'hormuz-week' && choice) tag = 'Hormuz · ' + choice
    const place = secret
      ? say('Mystery country', 'Negara misteri')
      : c.countries.map((k) => names.get(k) ?? k).join(' · ')
    const description = [
      place,
      choice,
      outcomeText(c, frame, selection, 'map', details),
      say(
        'Drag horizontally or use left and right arrows to rotate. Home resets.',
        'Geser mendatar atau gunakan panah kiri dan kanan untuk memutar. Home mengatur ulang.',
      ),
    ]
      .filter(Boolean)
      .join(' · ')
    return { focus: frame.focus, secret, level, tag, description, readings: frame.readings }
  }
  function updateOnlyMatch(article: HTMLElement) {
    if (!following) return
    const more = article.querySelector('[data-only-match]')
    if (deck.order(profile, true).length !== 1) return more?.remove()
    if (more) return
    const link = document.createElement('a')
    link.href = '#browse'
    link.dataset.onlyMatch = ''
    link.textContent = say(
      'Only one match · Find more stories →',
      'Hanya satu yang cocok · Cari cerita lain →',
    )
    article.querySelector('.feedEvidence')?.append(link)
  }
  if (card && learning && index === undefined) course.visit(card.id)
  const { page, map, hidden } = build(card, false, index)
  updateOnlyMatch(page)
  const shareHint = say(
    'Guess the country or open Evidence and sources before sharing.',
    'Tebak negaranya atau buka Penjelasan dan sumber sebelum membagikan cerita.',
  )
  const resize = new ResizeObserver(() => map?.draw())
  resize.observe(page.querySelector('canvas') ?? page)
  let timer: number | undefined
  const play = page.querySelector<HTMLButtonElement>('[data-play-time]')
  const picks = Array.from(page.querySelectorAll<HTMLButtonElement>('[data-pick]'))
  function stop() {
    window.clearTimeout(timer)
    timer = undefined
    play?.setAttribute('aria-pressed', 'false')
  }
  function select(c: FeedCard, n: number) {
    deck.choose(c.id, n, key(c.id))
    if (hidden && page.querySelector('[data-notice]')?.textContent === shareHint) notice('')
    const frame = present(c, n)
    if (learning && frame.delayDays)
      page.querySelector('h1')!.textContent =
        storyDepth(c, progress, frame.delayDays).title ?? frame.prompt
    const lede = page.querySelector('[data-story-lede]')
    if (lede) lede.textContent = frame.lede
    const meta = page.querySelector('.feedMeta')
    if (meta) meta.textContent = frame.label + ' · ' + period(c, frame, n)
    const gap = page.querySelector('[data-gap]')
    if (gap) gap.textContent = frame.gap ?? ''
    const outcome = page.querySelector('[data-outcome]')
    if (outcome) outcome.textContent = outcomeText(c, frame, n)
    const places = page.querySelector('.feedPlaces')
    if (places)
      places.textContent =
        c.countries.map((k) => names.get(k) ?? k).join(' · ') + ' · ' + c.source.split(' · ')[0]
    for (const [j, pick] of picks.entries()) pick.setAttribute('aria-pressed', String(j === n))
    map?.update(view(c, frame, n, false))
  }
  picks.forEach(
    (b, n) =>
      (b.onclick = () => {
        stop()
        if (card) select(card, n)
      }),
  )
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (play)
    play.onclick = () => {
      if (timer !== undefined) {
        stop()
        return
      }
      const tick = (n: number) => {
        if (!page.isConnected) return
        if (card) select(card, n)
        if (n + 1 === picks.length) {
          stop()
          return
        }
        play.setAttribute('aria-pressed', 'true')
        timer = window.setTimeout(() => tick(n + 1), 1250)
      }
      tick(motion.matches ? picks.length - 1 : 0)
    }
  const finish = () => {
    if (motion.matches) map?.finish()
    if (timer !== undefined && motion.matches) {
      stop()
      if (card) select(card, picks.length - 1)
    }
  }
  motion.addEventListener('change', finish)
  // Update explanations live, but prune only once the final selection is known.
  // Hide and history navigation can detach the dialog before its close event.
  let feedback: { modal: HTMLDialogElement; edited: boolean } | undefined
  function finishFollows() {
    const edited = feedback?.edited
    feedback = undefined
    if (edited) deck.refreshFollows(profile)
    return edited
  }
  const refreshFollowing = (message: string | null = '') => {
    // Pruning can move a retained visit. Keep its map and reading position mounted.
    if (deck.visit(hash) !== visit) {
      render()
      return
    }
    page.dataset.position = String(deck.position(hash))
    if (card) updateRelated(page, card)
    updateOnlyMatch(page)
    if (message !== null) notice(message)
    return true
  }
  function restoreFeedbackFocus() {
    const trigger = page.querySelector<HTMLElement>('[data-feedback]')
    if (
      !trigger ||
      (document.activeElement !== document.body && document.activeElement !== trigger)
    )
      return
    trigger.focus({ preventScroll: true })
    // The viewport may have shrunk while the dialog was open.
    const row = trigger.getBoundingClientRect()
    const bounds = root.getBoundingClientRect()
    const top = root.querySelector('.feedTabs')?.getBoundingClientRect().bottom ?? bounds.top
    if (row.top < top) root.scrollTop += Math.floor(row.top - top)
    else if (row.bottom > bounds.bottom) root.scrollTop += Math.ceil(row.bottom - bounds.bottom)
  }
  function cleanup() {
    finishFollows()
    stop()
    motion.removeEventListener('change', finish)
    resize.disconnect()
    map?.destroy()
  }
  const globe = page.querySelector('canvas')
  globe?.addEventListener('pointerdown', stop)
  globe?.addEventListener('keydown', (event) => {
    if (!event.defaultPrevented) return
    stop()
    if (isHeld()) retireDrag()
    else reset()
  })
  const status = page.querySelector('[data-notice]')
  function notice(value: string | HTMLInputElement) {
    status?.replaceChildren(value)
    return status
  }
  box.querySelector('[data-reveal]')?.addEventListener('click', () => {
    if (!card) return
    if (learning) course.visit(card.id, true)
    deck.reveal(card, key(card.id))
    render()
    const insight = root.querySelector<HTMLElement>('[data-insight]')
    if (!insight) return
    insight.focus()
    // Bring the whole source block into view when it fits below the tabs.
    // A short tail of hidden actions would otherwise consume the next swipe.
    const notes = insight.closest('.feedNotes')
    const tabs = root.querySelector('.feedTabs')
    if (
      notes &&
      tabs &&
      notes.getBoundingClientRect().height <=
        root.clientHeight - tabs.getBoundingClientRect().height - 20
    )
      root.scrollTop = root.scrollHeight
    revealIfNeeded(insight)
  })
  box.querySelector('[data-save]')?.addEventListener('click', (e) => {
    if (!toggleItem(profile, 'saved', id))
      return notice(limitMessage())?.scrollIntoView({ block: 'center' })
    if (profile.saved.includes(id)) deck.record(id, 'save')
    if (e.currentTarget instanceof window.HTMLElement)
      e.currentTarget.setAttribute('aria-pressed', String(profile.saved.includes(id)))
    notice(
      profile.saved.includes(id)
        ? say('Saved in You for this tab.', 'Tersimpan di Kamu untuk tab ini.')
        : say('Removed from saved.', 'Dihapus dari simpanan.'),
    )
  })
  if (card)
    for (const link of page.querySelectorAll('[data-related-case]'))
      link.addEventListener('click', () => course.focusSkill(subject(card), card.id))
  for (const link of box.querySelectorAll('[data-globe-link],[data-story-link]'))
    link.addEventListener('click', () => deck.record(id, 'open'))
  box.querySelector('[data-share]')?.addEventListener('click', () => {
    // Both the URL and the offline code contain the country in the story ID.
    if (hidden && deck.answer(key(id)) === undefined)
      return notice(shareHint)?.scrollIntoView({ block: 'center' })
    const code = '#read=' + id
    const field = document.createElement('input')
    field.readOnly = true
    field.setAttribute('aria-label', say('Story link or offline code', 'Tautan atau kode cerita'))
    // Back can restore a query from before the reader switched languages.
    const requested = new URLSearchParams(location.search).get('lang')
    const query = requested === 'en' || requested === 'id' ? say('?lang=en', '?lang=id') : ''
    field.value =
      location.protocol === 'file:' ? code : location.origin + location.pathname + query + code
    notice(field)
    field.focus()
    field.select()
  })
  function prepareStep(
    direction: number,
  ):
    | { id: string; lesson?: number; chapter?: number; visit?: symbol; commit: () => boolean }
    | undefined {
    if (series && (index !== undefined || direction < 0)) {
      const to = (index ?? series.last + 1) + direction
      if (to < series.first) return deck.prepare(hash, profile, direction)
      return {
        id,
        lesson: to > series.last ? undefined : to,
        commit: () => {
          if (!page.isConnected || deck.visit(hash) !== visit) return false
          course.series.move(to)
          return true
        },
      }
    }
    if (single) return direction > 0 ? deck.continueFrom(id, profile) : undefined
    const prepared = deck.prepare(hash, profile, direction)
    if (!prepared || hash !== '#feed') return prepared
    // Readers can skip placement. Pin the visual opener to a real forward
    // visit so a canceled preview never starts a lesson or records a score.
    if (
      direction > 0 &&
      deck.adaptive() &&
      !profile.hidden.includes('hormuz-week') &&
      course.series.offerAfter(deck.position(hash))
    ) {
      return {
        id: prepared.id,
        lesson: 0,
        commit: () => {
          if (!prepared.commit()) return false
          course.series.start(false)
          return true
        },
      }
    }
    const chapter =
      direction > 0 && deck.adaptive()
        ? (course.series.revisit(prepared.visit) ??
          (prepared.lessonDue ? course.series.suggest() : undefined))
        : undefined
    if (chapter !== undefined) {
      return {
        id: prepared.id,
        lesson: 5,
        chapter,
        commit() {
          if (!prepared.commit()) return false
          course.series.start(false, chapter, true)
          return true
        },
      }
    }
    return { ...prepared, lesson: course.series.preview(prepared.visit) }
  }
  box.querySelector('[data-feedback]')?.addEventListener('click', () => {
    if (!box.isConnected || feedback?.modal.open || !card || !choice) return
    const { topics, countries } = card
    // close() queues its event. Finish the previous edits before reopening,
    // and only reopen if the same story survived pruning.
    if (finishFollows() && following && !refreshFollowing()) return
    // A keyboard opening can interrupt a captured rotation. Retire both owners
    // without replacing the visit or resetting the camera.
    map?.cancelDrag()
    reset()
    const modal = document.createElement('dialog')
    const session = { modal, edited: false }
    feedback = session
    modal.className = 'feedFeedback'
    const mystery =
      practice &&
      scene(card, undefined).secret &&
      deck.answer(key(id)) === undefined &&
      !deck.shown(key(id))
    const options = mystery
      ? topics
      : [
          ...topics,
          ...countries.filter(
            (k) => choices.countries.includes(k) || profile.following.includes(k),
          ),
          ...card.regions.map((r) => 'region-' + r),
        ]
    modal.setAttribute('aria-label', feedbackLabel)
    const actions = [
      ['useful', say('I learned something', 'Saya belajar hal baru')],
      ['known', say('I knew this', 'Saya sudah tahu')],
      ['hard', say('Too difficult', 'Terlalu sulit')],
      ['more', say('More like this', 'Lebih banyak seperti ini')],
      ['less', say('Show less like this', 'Kurangi yang serupa')],
      ['hide', say('Not interested · hide', 'Tidak tertarik · sembunyikan')],
    ] as const
    modal.innerHTML = `<div class="feedLine"><strong>${feedbackLabel}</strong><button data-dismiss aria-label="${say('Close', 'Tutup')}">×</button></div><p>${explanation(choice.reason)}</p><h2>${say('Follow', 'Ikuti')}</h2><div data-options>${options.map((key) => `<button data-follow="${esc(key)}" aria-pressed="${profile.following.includes(key)}">${label(key)}</button>`).join('')}</div>${card.field ? '' : `<h2>${say('Worth your time?', 'Bermanfaat?')}</h2><div class="feedList"></div>`}`
    box.append(modal)
    const matchesFollowing = () => deck.order(profile, true).some((c) => c.id === id)
    const navigation = document.createElement('div')
    navigation.dataset.options = ''
    function updateNavigation() {
      navigation.replaceChildren()
      for (const [direction, title] of [
        [-1, say('Previous story', 'Cerita sebelumnya')],
        [1, say('Next story', 'Cerita berikutnya')],
      ] as const) {
        if (!prepareStep(direction)) continue
        const button = document.createElement('button')
        button.textContent = title
        button.onclick = () => {
          modal.close()
          // The step can be interrupted before it replaces this visit.
          if (finishFollows() && following && !refreshFollowing()) return
          step(direction)
        }
        navigation.append(button)
      }
      if (navigation.childElementCount) modal.querySelector('p')?.after(navigation)
      else navigation.remove()
    }
    updateNavigation()
    const previousNotice = status?.firstChild
    modal.onclose = () => {
      modal.remove()
      if (!box.isConnected || feedback !== session) return
      // close() releases the page before this event runs. Reconcile edits even
      // if a newer action now owns the notice or focus, independently.
      const message =
        status?.firstChild === previousNotice && !status?.contains(document.activeElement)
          ? modal.returnValue
          : null
      if (finishFollows() && following) {
        if (!refreshFollowing(message)) return
      } else if (message) notice(message)
      restoreFeedbackFocus()
    }
    modal.querySelector('[data-dismiss]')?.addEventListener('click', () => modal.close())
    for (const b of modal.querySelectorAll<HTMLButtonElement>('[data-follow]'))
      b.onclick = () => {
        const key = b.dataset.follow
        if (!key || !toggleItem(profile, 'following', key, b)) return
        session.edited = true
        deck.refreshFollows(profile, true)
        updateNavigation()
        const reason = modal.querySelector('p')
        if (reason)
          reason.textContent =
            following && !matchesFollowing()
              ? say(
                  'This story no longer matches what you follow.',
                  'Cerita ini tidak lagi sesuai dengan yang kamu ikuti.',
                )
              : explanation(choice.reason)
        b.setAttribute('aria-pressed', String(profile.following.includes(key)))
      }
    for (const [action, title] of card.field ? [] : actions) {
      const b = document.createElement('button')
      if (!deck.adaptive() && action !== 'hide') continue
      b.dataset.response = action
      b.textContent = title
      b.onclick = () => {
        if (action !== 'hide') {
          deck.record(id, action)
          modal.close(say('Feedback received for this tab.', 'Masukan diterima untuk tab ini.'))
          return
        }
        if (!profile.hidden.includes(id) && !toggleItem(profile, 'hidden', id, b)) return
        modal.close()
        finishFollows()
        deck.remove(id)
        if (single) location.hash = '#feed'
        else render()
      }
      modal.querySelector('.feedList')?.append(b)
    }
    const report = document.createElement('a')
    report.dataset.report = ''
    report.rel = 'noopener noreferrer'
    report.target = '_blank'
    report.href =
      'https://github.com/andikadeveloper/worlens/issues/new' +
      (mystery ? '' : '?title=' + encodeURIComponent('Story: ' + id))
    report.textContent = say(
      'Report an issue on GitHub (public) ↗',
      'Laporkan masalah di GitHub (publik) ↗',
    )
    modal.append(report)
    stop()
    modal.showModal()
  })
  // The existing keyboard shortcut also works while the story heading has focus.
  if (index === undefined && !following && prepareStep(1)) {
    const hint = document.createElement('span')
    hint.className = 'feedHint feedNext'
    hint.textContent = say('Next story ↓', 'Cerita berikutnya ↓')
    page.append(hint)
  }
  // Let a tall card scroll normally first. Require another gesture at its edge.
  const atEdge = (down: boolean) =>
    down ? root.scrollHeight - root.clientHeight - root.scrollTop <= 2 : root.scrollTop <= 1
  const canMove = (down: boolean) =>
    !box.querySelector('dialog[open]') &&
    atEdge(down) &&
    (down || deck.position(hash) > 0 || (!!series && index !== series.first))
  function turn(direction: number) {
    if (!page.isConnected || practice || box?.querySelector('dialog[open]')) return
    if (index !== undefined) {
      if (course.series.turn(direction)) render()
      return
    }
    const n = deck.panel(hash) + direction
    if (n < 0 || n > 2) return
    deck.setPanel(hash, n)
    render()
    root.querySelector<HTMLElement>('[data-card] h1')?.focus({ preventScroll: true })
  }
  const { step, reset, retireDrag, isHeld } = bindMotion(
    root,
    box,
    page,
    canMove,
    (direction) => {
      const next = prepareStep(direction)
      const target = next && byCard.get(next.id)
      if (!next || (!target && next.id)) return
      stop()
      return {
        mount: () => build(target, true, next.lesson, next.chapter, next.visit).page,
        commit() {
          if (box.querySelector('dialog[open]') || !next.commit()) return
          if (single) continueFeed()
          else render()
        },
      }
    },
    practice ? undefined : turn,
  )
  // Keyboard and assistive activation can arrive without a pointerdown. Only
  // an action on the live card, not a focus change, supersedes a settling step.
  page.addEventListener(
    'click',
    (e) => {
      if (isHeld() || !(e.target instanceof window.Element)) return
      if (e.target.closest('button,a,summary,input') || (e.target === globe && !e.detail)) reset()
    },
    true,
  )
  box.onkeydown = (e) => {
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.repeat ||
      e.target instanceof window.HTMLInputElement
    )
      return
    if (
      !practice &&
      !isHeld() &&
      !(e.target instanceof window.HTMLCanvasElement) &&
      !box.querySelector('dialog[open]') &&
      (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
    ) {
      e.preventDefault()
      reset()
      turn(e.key === 'ArrowLeft' ? -1 : 1)
      return
    }
    const down = e.key === 'ArrowDown' || e.key === 'PageDown'
    if ((down || e.key === 'ArrowUp' || e.key === 'PageUp') && canMove(down)) {
      e.preventDefault()
      step(down ? 1 : -1)
    }
  }
  let delta = 0,
    lastDelta = -Infinity,
    scrolling = false
  const onWheel = (e: WheelEvent) => {
    if (!(e.target instanceof window.Element) || e.target.closest('dialog')) return
    // Read the mode before the deltas. One three-line notch is a full step.
    const unit = e.deltaMode === 1 ? 24 : e.deltaMode === 2 ? root.clientHeight : 1
    if (e.ctrlKey || !e.deltaY) {
      delta = 0
      return
    }
    const now = window.performance.now()
    if (now - lastDelta >= 150) {
      delta = 0
      scrolling = false
    }
    lastDelta = now
    // Tabs share the scroll surface, but only the frame can page. Held and
    // sideways pulses likewise track native momentum without banking distance.
    if (!box.contains(e.target) || isHeld() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      if (!atEdge(e.deltaY > 0)) scrolling = true
      delta = 0
      return
    }
    // Once the gesture scrolls inside the card, its momentum belongs there too.
    if (!canMove(e.deltaY > 0)) scrolling = true
    if (scrolling || !deck.wheelReady(now)) return
    const pixels = e.deltaY * unit
    delta = delta * pixels > 0 ? delta + pixels : pixels
    if (Math.abs(delta) > 65) {
      deck.markWheel(now)
      step(Math.sign(delta))
    }
  }
  root.addEventListener('wheel', onWheel)
  return () => {
    root.removeEventListener('wheel', onWheel)
    reset()
    cleanup()
  }
}
