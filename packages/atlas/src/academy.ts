import { say as t } from './locale.ts'
import { courses, foundations, groups, lessonKey, findLesson } from './courses.ts'
import { mountScenario } from './course-scenarios.ts'
import { courseCover } from './course-cover.ts'
import type { Course } from './course-types.ts'
import type { Profile } from './feed-profile.ts'
import { createCourseProgress } from './course-progress.ts'
import { leadBrief, mountBriefing } from './briefing.ts'
import { forgetNarration, mountNarration } from './narration.ts'
import { utcDay, byCard } from './feed-deck.ts'
import { scene } from './feed-scenes.ts'
import { refineryExample } from './editorial.ts'
import { mountMap, type StreamCore } from './feed-map.ts'
import type { AtlasSnapshot } from './atlas-types.ts'

export const academyRoute = (hash: string) =>
  ['#start', '#courses', '#news'].includes(hash) ||
  hash.startsWith('#course=') ||
  // Classroom codes (#lesson=v1...) have a different grammar and owner.
  /^#lesson=(?!v\d+\.)[a-z][a-z0-9-]*\./.test(hash)

const duration = (course: Course) => course.lessons.reduce((sum, l) => sum + l.minutes, 0)
const meta = (course: Course) =>
  `${course.lessons.length} ${t('lessons', 'pelajaran')} · ${duration(course)} ${t('min', 'menit')}`
const unit = (n: number) => String(n).padStart(2, '0')
const labels = () => [
  t('Reading the world', 'Membaca dunia'),
  t('Power', 'Kekuatan'),
  t('Conflict', 'Konflik'),
  t('Modern geopolitics', 'Geopolitik modern'),
]

export function createAcademy(core: StreamCore, d3: AtlasSnapshot['d3']) {
  const { esc } = core
  let disruption: number | undefined
  const scenarios = new Map<string, number[]>()
  function straitLab(panel: HTMLElement) {
    const card = byCard.get('hormuz-week')!
    const frame = scene(card, disruption)
    const description = t(
      'Strait of Hormuz, off Oman. Drag horizontally or press ← → to rotate. Enter resets the view.',
      'Selat Hormuz di lepas pantai Oman. Geser mendatar atau tekan ← → untuk memutar. Tekan Enter untuk kembali.',
    )
    panel.innerHTML = `<span class="courseKicker">${esc(frame.label)}</span><canvas tabindex="0" role="img"></canvas><small>${description}</small>
      <h3 id="straitQuestion">${t('What if the Strait of Hormuz closed completely?', 'Bagaimana jika Selat Hormuz ditutup total?')}</h3>
      <p id="straitScope">${t('Choose the length of the closure to see the total volume of oil shipments affected.', 'Pilih lama penutupan untuk melihat total volume pengiriman minyak yang terdampak.')}</p>
      <div class="courseActions" role="group" aria-labelledby="straitQuestion" aria-describedby="straitScope">${frame.choices.map((label) => `<button>${esc(label)}</button>`).join('')}</div><output></output>
      <a target="_blank" rel="noopener noreferrer" href="${esc(card.url)}">${esc(card.source)} ↗</a>`
    const canvas = panel.querySelector('canvas')!
    const view = mountMap(
      canvas,
      core,
      d3,
      card,
      { description, readings: frame.readings },
      () => {},
    )
    // mountMap paints immediately. The initial resize notification usually
    // reports that same size; a second projection would delay the first paint.
    let width = canvas.clientWidth
    let height = canvas.clientHeight
    const resize = new window.ResizeObserver(() => {
      if (width === canvas.clientWidth && height === canvas.clientHeight) return
      width = canvas.clientWidth
      height = canvas.clientHeight
      view?.draw()
    })
    resize.observe(canvas)
    const buttons = panel.querySelectorAll('button')
    function update(i?: number) {
      const current = scene(card, i)
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
      panel.querySelector('output')!.textContent = current.delayDays
        ? current.result +
          t(' Refinery example: ', ' Contoh kilang: ') +
          refineryExample(current.delayDays)
        : t(
            'Assume a refinery has three days of oil and its delivery is delayed for the duration of the closure.',
            'Anggap stok minyak di kilang cukup untuk tiga hari dan pasokannya tertunda selama selat ditutup.',
          )
      return current
    }
    update(disruption)
    buttons.forEach((b, i) => {
      b.onclick = () => {
        disruption = i
        const current = update(i)
        view?.update({ description, readings: current.readings })
      }
    })
    return () => {
      resize.disconnect()
      view?.destroy()
    }
  }
  const progress = createCourseProgress(courses)
  const attempts = new Map<string, Map<number, number>>()
  const title = (c: Course) => esc(t(...c.title))
  const complete = (c: Course) =>
    c.lessons.filter((_, i) => progress.score(lessonKey(c, i)) !== undefined).length
  function bar(c: Course) {
    const n = complete(c)
    return `<span class="courseCount">${n} / ${c.lessons.length} ${t('complete', 'selesai')}</span><progress aria-label="${title(c)}" value="${n}" max="${c.lessons.length}"></progress>`
  }
  function tile(c: Course) {
    const n = complete(c)
    return `<a class="courseTile" data-course-tile="${c.id}" href="#course=${c.id}">${courseCover(c.id, courses.indexOf(c))}<span><small>${meta(c)}</small><b>${title(c)}</b>${n ? bar(c) : ''}</span></a>`
  }
  function next(c: Course) {
    const last = findLesson(progress.last())
    if (last?.course === c && progress.score(last.key) === undefined) return last.index
    return c.lessons.findIndex((_, i) => progress.score(lessonKey(c, i)) === undefined)
  }
  function hero(c: Course, home: boolean) {
    const i = next(c),
      started = progress.last()?.startsWith(c.id + '.') || complete(c) > 0
    const syllabus = home && (!started || i < 0)
    const action = syllabus
      ? started
        ? t('Review course', 'Tinjau kursus')
        : t('Start learning', 'Mulai belajar')
      : i < 0
        ? t('Revisit lesson 1', 'Ulangi pelajaran 1')
        : started
          ? t(`Continue lesson ${i + 1}`, `Lanjut pelajaran ${i + 1}`)
          : t('Start lesson 1', 'Mulai pelajaran 1')
    const href = syllabus ? '#course=' + c.id : '#lesson=' + lessonKey(c, Math.max(0, i))
    return `<section class="courseHero">${courseCover('cover', courses.indexOf(c))}<div>
      <span class="courseKicker">${home ? (started ? t('Your course', 'Kursusmu') : t('Start here', 'Mulai di sini')) : t('Course', 'Kursus')} &nbsp; / &nbsp; ${meta(c)}</span>
      <h1 tabindex="-1">${title(c)}</h1>
      <p>${esc(t(...c.summary))}</p>${started ? bar(c) : ''}
      <div class="courseActions"><a data-course-lead class="courseGo" href="${href}">${action} <span aria-hidden="true">→</span></a>
      ${home && !syllabus ? `<a href="#course=${c.id}">${t('Outline', 'Silabus')}</a>` : ''}</div></div></section>`
  }
  let headline: string | undefined
  function homePage(panel: HTMLElement, profile: Profile, day: string) {
    const brief = leadBrief(day, profile.hidden)
    const current = findLesson(progress.last())?.course ?? foundations
    const interests = new Set([...profile.topics, ...profile.following, ...profile.countries])
    const match = [
      ['IDN', 'indonesia'],
      ['resources', 'minerals'],
      ['energy', 'oil'],
      ['trade', 'supply-chains'],
      ['security', 'relations'],
      ['economy', 'political-economy'],
      ['history', 'cold-war'],
      ['technology', 'chips'],
      ['climate', 'water-food'],
      ['conflict', 'ww1'],
      ['diplomacy', 'relations'],
      ['CHN', 'china'],
      ['USA', 'usa'],
      ['IND', 'india'],
    ]
    const picks = new Set(match.filter(([k]) => interests.has(k)).map(([, id]) => id))
    if (
      profile.regions.includes('southeast-asia') ||
      profile.following.includes('region-southeast-asia')
    )
      picks.add('asean')
    const recommended = [
      ...new Set([
        ...courses.filter((c) => picks.has(c.id)),
        ...courses.filter((c) =>
          ['foundations', 'empires', 'indonesia', 'chips', 'oil'].includes(c.id),
        ),
      ]),
    ]
      .filter((c) => c !== current)
      .slice(0, 3)
    const historyPicks = groups[1].list.filter((c) => c !== current && !recommended.includes(c))
    const history = historyPicks[Math.floor(Date.parse(day) / 86400000) % historyPicks.length]
    panel.innerHTML = `<div data-dashboard>${hero(current, true)}
      <div class="courseDaily">
        <article aria-labelledby="dailyNews">
          <span class="courseKicker" id="dailyNews">${t('News · Daily briefing', 'Berita · Ringkasan harian')}</span>
          <h2><a href="${brief ? esc(brief.href) : '#news'}">${brief ? esc(brief.title) : t('Open the archive', 'Buka arsip')}&nbsp;→</a></h2>
          <p>${brief ? esc(brief.summary) : t('All cases are hidden.', 'Semua kisah disembunyikan.')}</p>
          <footer>
            <a href="#brief">${t('Today’s reading list', 'Bacaan hari ini')}</a>
            <a data-open-stories href="#feed">${t('Visual stories', 'Cerita visual')}</a>
          </footer>
        </article>
        <article aria-labelledby="historyPick">
          <span class="courseKicker" id="historyPick">${t('History pick', 'Pilihan sejarah')}</span>
          <h2><a href="#course=${history.id}">${title(history)}&nbsp;→</a></h2>
          <p>${esc(t(...history.summary))}</p>
        </article>
      </div>
      <h2>${t('Recommended courses', 'Rekomendasi kursus')}</h2><div class="courseGrid">${recommended.map(tile).join('')}</div></div>`
    if (!brief) return
    // Keep the native #news link. Only carry an actual same-tab activation
    // into the next visit, not Back/Forward or a typed fragment.
    let activation: MouseEvent | undefined
    const link = panel.querySelector<HTMLAnchorElement>('a[href="#news"]')!
    link.onclick = (event) => {
      if (!event.button && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey)
        activation = event
    }
    return () => {
      if (activation && !activation.defaultPrevented && location.hash === '#news')
        headline = brief.story
    }
  }
  function syllabus(c: Course) {
    const units =
      c === foundations
        ? labels()
        : [
            t('Opening readings', 'Bacaan awal'),
            t('Working with evidence', 'Menelaah bukti'),
            t('Intermediate · Decisions', 'Menengah · Pengambilan keputusan'),
            t('Advanced · Case briefs', 'Lanjutan · Ringkasan kasus'),
          ]
    return `<a class="courseBack" href="#courses">← ${t('All courses', 'Semua kursus')}</a>${hero(c, false)}<section data-syllabus><h2>${t('Course lessons', 'Daftar pelajaran')}</h2>${c.lessons
      .map((l, i) => {
        const key = lessonKey(c, i),
          score = progress.score(key)
        return `${!(i % 3) ? `<h3 class="courseKicker">${unit(1 + i / 3)} / ${units[i / 3]}</h3>` : ''}<a href="#lesson=${key}" ${i === next(c) ? 'aria-current="step"' : ''}><span>${score !== undefined ? '✓' : unit(i + 1)}</span><b>${esc(t(...l.title))}</b><small>${score !== undefined ? `${score}/${l.quiz.length} · ` : ''}${l.minutes} ${t('min', 'mnt')}</small></a>`
      })
      .join('')}</section>`
  }
  function guidedPaths() {
    const paths = [
      {
        heading: t(
          'Intermediate · Trace a shipping delay',
          'Menengah · Telusuri keterlambatan pengiriman',
        ),
        reason: t(
          'Follow a container between ships, trace a detour and calculate when a factory will run out of parts.',
          'Ikuti peti kemas yang berpindah kapal, telusuri rute memutar, lalu hitung kapan pabrik akan kehabisan komponen.',
        ),
        lessons: [
          'southeast-asia.hub',
          'middle-east.detour',
          'supply-chains.detour',
          'supply-chains.stock-clock',
        ],
      },
      {
        heading: t('Advanced · Test a backup supplier', 'Lanjutan · Uji pemasok cadangan'),
        reason: t(
          'Trace shared refineries, machines and freight services. Decide which backup is worth paying for.',
          'Telusuri ketergantungan pada kilang, mesin, dan layanan angkutan yang sama. Tentukan layanan cadangan yang layak dibeli.',
        ),
        lessons: [
          'minerals.refining',
          'chips.tools',
          'supply-chains.services',
          'supply-chains.booking-budget',
        ],
      },
    ]
    const tracks = paths.map(({ heading, reason, lessons }, i) => {
      const current = lessons.find((key) => progress.score(key) === undefined)
      const steps = lessons.map((key) => {
        const { course, lesson } = findLesson(key)!
        const status =
          key === current
            ? t('Next', 'Berikutnya')
            : progress.score(key) !== undefined
              ? t('Done', 'Selesai')
              : ''
        return `<li><a href="#lesson=${key}" ${key === current ? 'aria-current="step"' : ''}>
          <small>${status ? `<b>${status} · </b>` : ''}${title(course)}</small>${esc(t(...lesson.title))}</a></li>`
      })
      return `<article aria-labelledby="coursePath${i}"><h2 id="coursePath${i}">${esc(heading)}</h2>
        <p>${esc(reason)}</p><ol>${steps.join('')}</ol>
        ${current ? '' : `<b class="courseKicker">${t('Path complete', 'Jalur selesai')}</b>`}</article>`
    })
    // Both paths share the single disclosure restored by the reader on Back.
    return `<details class="coursePaths">
      <summary>${t('Guided paths · Intermediate / Advanced', 'Jalur belajar · Menengah / Lanjutan')}</summary>
      <div class="courseDaily">${tracks.join('')}</div></details>`
  }
  function catalog(panel: HTMLElement, query: string) {
    panel.innerHTML = `<h1 tabindex="-1">${t('All courses', 'Semua kursus')}</h1><p>${courses.length} ${t('free courses · No sign-up', 'kursus gratis · Tanpa pendaftaran')}</p>
      <input data-course-search type="search" placeholder="${t('Find a course or lesson', 'Cari kursus atau pelajaran')}" aria-label="${t('Find a course or lesson', 'Cari kursus atau pelajaran')}">
      ${guidedPaths()}
      <p data-course-empty role="status" hidden>${t('No matching courses. Try a different subject.', 'Kursus tidak ditemukan. Coba topik lain.')}</p>${groups.map((g) => `<section><h2>${t(...g.title)}</h2><div class="courseGrid">${g.list.map(tile).join('')}</div></section>`).join('')}`
    const input = panel.querySelector<HTMLInputElement>('input')!
    const paths = panel.querySelector<HTMLDetailsElement>('.coursePaths')!
    input.value = query
    function update() {
      const q = input.value.trim().toLowerCase()
      paths.hidden = !!q
      let count = 0
      for (const section of panel.querySelectorAll('section')) {
        let matched = false
        for (const item of section.querySelectorAll<HTMLElement>('[data-course-tile]')) {
          const c = courses.find((c) => c.id === item.dataset.courseTile)!
          item.hidden = ![
            c.id,
            ...c.title,
            ...c.summary,
            ...c.lessons.flatMap((l) => l.title),
          ].some((str) => str.toLowerCase().includes(q))
          if (!item.hidden) {
            count++
            matched = true
          }
        }
        section.hidden = !matched
      }
      panel.querySelector<HTMLElement>('[data-course-empty]')!.hidden = !!count
    }
    input.oninput = update
    update()
  }
  function read(panel: HTMLElement, match: NonNullable<ReturnType<typeof findLesson>>) {
    const { course: c, lesson: l, index, key } = match
    progress.visit(key)
    const answers = attempts.get(key) ?? new Map<number, number>()
    attempts.set(key, answers)
    const hook = t(...l.hook)
    const sources = [l.source, ...(l.more ?? [])]
    panel.innerHTML = `<article class="courseRead"><a class="courseBack" href="#course=${c.id}">← ${title(c)}</a>
    <div class="courseRow"><span class="courseKicker">${t('Lesson', 'Pelajaran')} ${index + 1} / ${c.lessons.length} · ${l.minutes} ${t('min', 'menit')}</span><button data-mark-lesson></button></div>
    <h1 tabindex="-1">${esc(t(...l.title))}</h1><p class="courseHook">${esc(hook)}</p><div data-audio></div>${key === 'foundations.straits' ? '<section data-strait></section>' : ''}
    ${l.sections.map((s, i) => `<h2>${esc(t(...s.title))}</h2><p>${esc(t(...s.body))}</p>${i === 0 ? `<a class="courseActivity" data-activity href="${esc(l.activity.href)}">${esc(t(...l.activity.label))} →</a>` : ''}`).join('')}
    <section class="courseSources"><span class="courseKicker">${t('Sources · online', 'Sumber · daring')}</span>${sources.map((src) => `<a href="${esc(src.url)}" target="_blank" rel="noopener noreferrer">${esc(src.name)} ↗</a>`).join('')}</section>
    <h2>${t('Check your understanding', 'Uji pemahamanmu')}</h2>
    ${l.quiz.map((q, i) => `<fieldset data-question><legend>${i + 1}. ${esc(t(...q.question))}</legend>${q.options.map((o, j) => `<button data-answer-index="${j}">${esc(t(...o))}</button>`).join('')}<div role="status"></div></fieldset>`).join('')}
    <div data-result role="status"></div><div class="courseActions"><a class="courseGo" data-next-lesson href="${index + 1 < c.lessons.length ? '#lesson=' + lessonKey(c, index + 1) : '#course=' + c.id}">${index + 1 < c.lessons.length ? t('Next lesson', 'Pelajaran berikutnya') : t('Course overview', 'Ikhtisar kursus')} →</a><a href="#practice">${t('Practice', 'Latihan')}</a></div>
    </article>`
    const mark = panel.querySelector<HTMLButtonElement>('[data-mark-lesson]')!
    function update() {
      const saved = progress.bookmarked(key)
      mark.setAttribute('aria-pressed', String(saved))
      mark.textContent = saved ? t('Saved ✓', 'Tersimpan ✓') : t('Save lesson', 'Simpan pelajaran')
    }
    mark.onclick = () => {
      progress.toggleBookmark(key)
      update()
    }
    update()
    const result = panel.querySelector<HTMLElement>('[data-result]')!
    function score(write: boolean) {
      if (answers.size !== l.quiz.length) return
      const points = l.quiz.filter((q, i) => q.correct === answers.get(i)).length
      if (write) progress.finish(key, points)
      result.innerHTML = `<p data-score>${t('Lesson complete', 'Pelajaran selesai')} · ${points}/${l.quiz.length}</p><button>${t('Try again', 'Coba lagi')}</button>`
      result.querySelector('button')!.onclick = () => {
        answers.clear()
        result.replaceChildren()
        for (const row of panel.querySelectorAll('[data-question]')) {
          row.querySelector('[role=status]')!.replaceChildren()
          for (const btn of row.querySelectorAll('button')) {
            btn.removeAttribute('aria-disabled')
            btn.removeAttribute('aria-pressed')
          }
        }
        panel.querySelector<HTMLElement>('[data-answer-index]')!.focus()
      }
    }
    panel.querySelectorAll('[data-question]').forEach((row, i) => {
      const q = l.quiz[i],
        buttons = row.querySelectorAll('button')
      function show(choice: number) {
        buttons.forEach((b, j) => {
          b.setAttribute('aria-disabled', 'true')
          b.setAttribute('aria-pressed', String(choice === j))
        })
        row.querySelector('[role=status]')!.innerHTML =
          `<p data-feedback-lesson><b>${choice === q.correct ? t('Correct', 'Benar') : t('Best answer', 'Jawaban terbaik') + ': ' + esc(t(...q.options[q.correct]))}</b> · ${esc(t(...q.why))}</p>`
      }
      buttons.forEach((btn, j) => {
        btn.onclick = () => {
          if (answers.has(i)) return
          answers.set(i, j)
          show(j)
          score(true)
        }
      })
      if (answers.has(i)) show(answers.get(i)!)
    })
    score(false)
    mountScenario(panel.querySelector<HTMLElement>('.courseSources')!, key, scenarios)
    const lab = panel.querySelector<HTMLElement>('[data-strait]')
    const stopMap = lab && straitLab(lab)
    const stopAudio = mountNarration(panel.querySelector<HTMLElement>('[data-audio]')!, key, [
      t(...l.title),
      hook,
      ...l.sections.flatMap((s) => [t(...s.title), t(...s.body)]),
    ])
    return () => {
      stopMap?.()
      stopAudio()
    }
  }
  function mount(panel: HTMLElement, hash: string, profile: Profile, query = '') {
    const day = utcDay()
    if (hash === '#start') return homePage(panel, profile, day)
    if (hash === '#news') {
      const selected = headline
      headline = undefined
      panel.innerHTML = `<h1 tabindex="-1">${t('News', 'Berita')}</h1><div data-briefing></div>`
      return mountBriefing(
        panel.querySelector<HTMLElement>('[data-briefing]')!,
        profile.hidden,
        day,
        selected,
      )
    } else if (hash === '#courses') catalog(panel, query)
    else {
      const c = courses.find((c) => hash === '#course=' + c.id)
      const match = hash.startsWith('#lesson=') && findLesson(hash.slice(8))
      if (c) panel.innerHTML = syllabus(c)
      else if (match) return read(panel, match)
      else
        panel.innerHTML = `<h1 tabindex="-1">${t('Course or lesson unavailable', 'Kursus atau pelajaran tidak tersedia')}</h1><a href="#courses">${t('All courses', 'Semua kursus')} →</a>`
    }
  }
  function settings(parent: HTMLElement) {
    const panel = document.createElement('section')
    panel.dataset.savedLessons = ''
    const render = () => {
      const saved = courses.flatMap((c) =>
        c.lessons.flatMap((l, i) => {
          const key = lessonKey(c, i)
          return progress.bookmarked(key)
            ? [`<a href="#lesson=${key}">${esc(t(...l.title))} →</a>`]
            : []
        }),
      )
      panel.innerHTML = `<h2>${t('Saved lessons', 'Pelajaran tersimpan')}</h2><div class="feedList">${saved.join('') || t('No saved lessons yet.', 'Belum ada pelajaran tersimpan.')}</div>`
    }
    render()
    const controls = document.createElement('div')
    parent.append(panel, controls)
    return progress.mountSettings(controls, () => {
      for (const key of attempts.keys()) forgetNarration(key)
      attempts.clear()
      disruption = undefined
      scenarios.clear()
      render()
    })
  }
  return {
    mount,
    settings,
    review: progress.mountReview,
    due: progress.due,
    busy: () => progress.busy() || [...attempts.values()].some((a) => a.size > 0),
  }
}
