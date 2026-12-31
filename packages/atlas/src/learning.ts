import { relatedCase } from './story-cases.ts'
import { curriculumList } from './level-story.ts'
import { createSeries } from './visual-series.ts'
import {
  fresh,
  readProgress,
  recordStory,
  weekly,
  place,
  attempt,
  level,
  evidence,
  ready,
  unlockDay,
  graduate,
  report,
  currentWins,
  repeats,
  rankLessons,
  lessonId,
  reviewLesson,
  type Progress,
} from '../../domain/src/progression.ts'
import { type createReaderStore, learning } from './reader-state.ts'
import {
  cases,
  fields,
  ranks,
  placement,
  trialTasks,
  application,
  exposure,
  type Task,
  type Pair,
} from './geopolitics.ts'
import { say } from './locale.ts'

const routes = [
  '#curriculum',
  '#progress',
  '#placement',
  '#check',
  '#weekly',
  '#simulation',
  '#challenge',
]
export const learningRoute = (hash: string) => routes.includes(hash)
const storageKey = 'worlens.learning.1'
const today = () => Math.floor(Date.now() / 86400000)
type Round = {
  rank: number
  hash: string
  ids: number[]
  questions: Task[]
  answers: boolean[]
  index: number
  day: number
  flip: boolean[]
  unscored?: boolean
  field?: number
  quantity?: string
  decision?: number
  outcome?: boolean
}
type Sheet = (title: string, html: string) => void
const t = say

export function createLearning(
  store: ReturnType<typeof createReaderStore>,
  root: HTMLElement,
  redraw: () => void,
) {
  const current = () => store.getState().learning
  const set = (p: Progress) => store.dispatch(learning.actions.replace(p))
  let copy: string | null = null
  let dirty = false,
    conflict = false,
    writing = 0
  let focus: { skill: number; story: string } | undefined
  let unfinished: Round | undefined
  let placementReview: boolean[] | undefined
  let round: Round | undefined
  let result: Pair | undefined
  let saving = false
  let storageError = false
  // A separate explicit grant. A saved feed or legacy geography score never
  // authorizes writing a knowledge profile.
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (raw && raw.length < 65536 && navigator.locks) {
      const saved = readProgress(JSON.parse(raw).progress)
      if (saved) {
        set(saved)
        copy = raw
      }
    }
  } catch {
    storageError = true
  }
  const saveLabel = () =>
    copy
      ? t('Stop saving and delete copy', 'Berhenti menyimpan dan hapus salinan')
      : t('Save progress on this device', 'Simpan kemajuan di perangkat ini')
  function status() {
    const button = root.querySelector<HTMLButtonElement>('[data-save-learning]')
    if (button) {
      button.disabled = saving
      button.setAttribute('aria-pressed', String(!!copy))
      button.textContent = saveLabel()
    }
    const note = root.querySelector('[data-storage-status]')
    if (note)
      note.textContent = storageError
        ? t(
            'Storage unavailable. Any previously saved copy may still be on this device.',
            'Penyimpanan tidak tersedia. Salinan sebelumnya mungkin masih ada di perangkat ini.',
          )
        : conflict
          ? t(
              'Another tab changed the copy. Saving here is paused.',
              'Tab lain mengubah salinan. Penyimpanan di sini dijeda.',
            )
          : copy
            ? t(
                'Saving on this device. Anyone using this browser profile can see your progress.',
                'Tersimpan di perangkat ini. Pengguna profil peramban ini bisa melihat kemajuanmu.',
              )
            : t(
                'This tab only. Saving includes case results, dates and story IDs.',
                'Hanya di tab ini. Jika disimpan, salinan mencakup hasil latihan, tanggal, dan ID cerita.',
              )
  }
  function withdraw() {
    copy = null
    conflict = true
    dirty = true
    status()
  }
  window.addEventListener('storage', (e) => {
    if (copy && (e.key === storageKey || e.key === null)) {
      try {
        if (window.localStorage.getItem(storageKey) !== copy) withdraw()
      } catch {
        withdraw()
      }
    }
  })
  async function write(action: 'save' | 'stop' | 'update' | 'reset') {
    const grant = copy
    if (action === 'update' && (!grant || saving)) return
    if (saving) return
    if (action !== 'update') saving = true
    writing++
    status()
    try {
      await navigator.locks.request(storageKey, () => {
        const live = window.localStorage.getItem(storageKey)
        if (action === 'update' && (saving || !grant || copy !== grant)) return
        if (live !== grant && action !== 'reset') {
          if (action === 'save' && live) {
            if (
              !window.confirm(
                t(
                  'Replace the saved progress from another tab with this tab’s progress?',
                  'Ganti kemajuan tersimpan dari tab lain dengan kemajuan di tab ini?',
                ),
              )
            ) {
              withdraw()
              return
            }
          } else {
            withdraw()
            return
          }
        }
        if (action === 'stop' || action === 'reset') {
          window.localStorage.removeItem(storageKey)
          copy = null
          dirty = true
        } else {
          const next = JSON.stringify({ revision: window.crypto.randomUUID(), progress: current() })
          window.localStorage.setItem(storageKey, next)
          copy = next
          dirty = false
        }
        storageError = conflict = false
      })
    } catch {
      storageError = true
      dirty = true
    } finally {
      writing--
      if (action !== 'update') saving = false
      status()
    }
  }
  function change(p: Progress) {
    if (p === current()) return
    set(p)
    dirty = true
    void write('update')
  }
  const series = createSeries(current, change, today)
  function visit(id: string, reveal = false) {
    const p = current()
    if (p.active) change(recordStory(p, id, reveal))
  }
  function summary() {
    const p = current()
    return `<a class="learnSummary" href="#progress"><span>${t('Geopolitics', 'Geopolitik')}<small>${p.active || p.xp ? t(...ranks[p.rank]) + ' · ' + t('Level ', 'Level ') + level(p) + ' · ' + p.xp + ' XP' : t('Find your level and build seven skills', 'Cek level dan latih tujuh kemampuan')}</small></span><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></a>`
  }
  function go(hash: string) {
    history.replaceState(null, '', hash)
    redraw()
  }
  function progress(sheet: Sheet, adaptive: boolean) {
    const p = current(),
      day = today(),
      count = currentWins(p).length
    const available = weekly(p, day)
    const canPlace = p.placement === null && !Object.keys(p.cases).length
    const needsLesson = !rankLessons(p).some((n) => p.cases[lessonId(n)]?.pass)
    const review = reviewLesson(p)
    const waitForReview = review !== undefined && p.cases[lessonId(review)].last >= day
    const suggested =
      review !== undefined
        ? waitForReview
          ? undefined
          : review
        : series.recommendation('promotion')
    const wantsLesson = !p.complete && (needsLesson || review !== undefined)
    const scoring = adaptive && !p.paused
    const offerLesson = wantsLesson && scoring && !canPlace && suggested !== undefined
    const due = unlockDay(p)
    const challenge = ready(p, day)
    const next = p.complete
      ? t(
          'All six ranks complete. Revisit a skill to check retention.',
          'Enam peringkat tuntas. Ulangi latihan untuk mengecek daya ingat.',
        )
      : wantsLesson && !scoring
        ? t(
            'Resume learning and enable story adaptation in Interests to record lesson checks.',
            'Lanjutkan pembelajaran dan aktifkan penyesuaian cerita di Minat agar tes pelajaran tercatat.',
          )
        : waitForReview
          ? t(
              `Try level ${review + 1} again tomorrow (UTC). You keep your level.`,
              `Ulangi level ${review + 1} besok (UTC). Levelmu tetap.`,
            )
          : review !== undefined
            ? t(
                `Level ${review + 1} needs another try. Your earlier pass still counts toward your level.`,
                `Ulangi level ${review + 1}. Hasil sebelumnya tetap dihitung untuk levelmu.`,
              )
            : needsLesson && count >= 5
              ? t(
                  'Pass a lesson check in this rank to start the two-day wait.',
                  'Lulus satu tes pelajaran di peringkat ini untuk memulai jeda dua hari.',
                )
              : challenge
                ? t(
                    'Your challenge is ready. Solve three cases, then make a decision with new figures.',
                    'Tantangan siap. Selesaikan tiga kasus, lalu ambil keputusan berdasarkan angka baru.',
                  )
                : due !== null
                  ? t(
                      `Try a new situation in ${due - day} day${due - day === 1 ? '' : 's'} to confirm your progress.`,
                      `Coba situasi baru dalam ${due - day} hari untuk memastikan kemajuanmu.`,
                    )
                  : t(
                      `Show ${5 - count} more skill${count === 4 ? '' : 's'}${needsLesson ? ' and pass a lesson check' : ' to unlock a rank challenge'}.`,
                      `Selesaikan kasus dalam ${5 - count} kemampuan lagi${needsLesson ? ', termasuk satu tes pelajaran' : ' untuk membuka tantangan peringkat'}.`,
                    )
    const weekReady = p.week === null || day - p.week >= 7
    const recent = report(p, day),
      previous = report(p, day - 30)
    const fmt = (r: ReturnType<typeof report>) =>
      r.count ? t(`${r.first} of ${r.count}`, `${r.first} dari ${r.count}`) : '—'
    const rank = t(...ranks[p.rank])
    const scores = [p.series?.bridge, p.series?.dock].filter((v) => typeof v === 'boolean')
    const right = scores.filter(Boolean).length
    sheet(
      t('Geopolitics', 'Geopolitik'),
      `<div class="learnPanel">
 <div class="learnHero">
 <div><small data-level>${t('Level', 'Level')} ${level(p)} / 30</small><h2>${rank}</h2></div><strong data-xp>${p.xp} XP</strong>
 <div class="learnSteps" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<i class="${i < count ? 'done' : ''}"></i>`).join('')}</div>
 <p>${next}</p>
 ${offerLesson ? `<a data-chapter="${suggested + 1}" href="#feed">${review !== undefined ? t('Review level', 'Ulangi level') : t('Try level', 'Coba level')} ${suggested + 1} →</a>` : ''}
 </div>
 ${result ? `<p class="learnNotice" role="status">${t(...result)}</p>` : ''}
 <div class="learnActions">
 ${canPlace ? `<a data-placement href="#placement" class="solid">${unfinished ? t('Resume placement', 'Lanjutkan tes awal') : t('Find my level · 5 questions', 'Cek levelku · 5 pertanyaan')}</a>` : ''}
 ${challenge ? `<a href="#challenge" class="solid">${t('Take the rank challenge', 'Ikuti tantangan peringkat')}</a>` : ''}
 ${available.length ? `<a data-check href="#check" class="${challenge || canPlace || offerLesson ? 'pill' : 'solid'}">${t('Quick check', 'Latihan singkat')}</a>` : `<p>${t('All caught up. More practice tomorrow.', 'Latihan selesai. Kembali besok.')}</p>`}
 <a href="#feed" class="pill">${t('Read stories', 'Baca cerita')}</a></div>
 ${placementReview ? `<details data-placement-review><summary>${t('Review your placement answers', 'Tinjau hasil tes awal')}</summary><ol>${placement.map((q, i) => `<li><strong>${placementReview![i] ? t('Correct', 'Benar') : t('Review', 'Tinjau')} · ${t(...q.context)}</strong><p>${t(...q.answer)}. ${t(...q.reason)}</p></li>`).join('')}</ol></details>` : ''}
 ${p.active && !copy ? `<button data-open-saving class="plain">${t('This tab only · Manage saving', 'Hanya di tab ini · Kelola penyimpanan')} →</button>` : ''}
 ${scores.length ? `<p class="learnNotice" data-series-progress>${t(`Visual stories · ${right} of ${scores.length} correct on the first try`, `Cerita visual · ${right} dari ${scores.length} benar pada percobaan pertama`)}</p>` : ''}
 <section><h2>${t('Your skills', 'Kemampuanmu')}</h2>
 <p>${t('Each bar counts the ranks where you demonstrated a skill. Multiple cases in one rank count once.', 'Tiap batang menghitung peringkat tempat kamu menunjukkan satu kemampuan. Beberapa kasus pada peringkat yang sama dihitung sekali.')}</p>
 ${fields
   .map((field, i) => {
     const s = evidence(p, i)
     const label =
       p.gaps.includes(i) || s.review
         ? t('Review next', 'Perlu ditinjau')
         : s.retained
           ? t('Recalled later', 'Diingat kembali')
           : s.passed >= 3
             ? t('Practiced', 'Terlatih')
             : s.tested
               ? t('Early evidence', 'Bukti awal')
               : t('Untested', 'Belum diuji')
     return `<div class="learnSkill" data-skill><b>${t(...field)}</b><small>${label}</small><progress aria-label="${t(...field)}" max="6" value="${s.passed}"></progress><span>${s.passed}/6</span></div>`
   })
   .join('')}
 </section>
 <section><h2>${t('Keep practicing', 'Lanjut berlatih')}</h2><div class="feedList">
 <a href="#curriculum">${t('All 30 levels', 'Semua 30 level')} →</a>
 <a data-series-start href="#feed">${t('Visual stories · The routes we rely on', 'Cerita visual · Jalur yang kita andalkan')} →</a>
 ${weekReady && available.length === 3 ? `<a href="#weekly">${t('Weekly challenge · 3 cases', 'Tantangan mingguan · 3 kasus')} →</a>` : `<p>${weekReady ? t('More cases tomorrow.', 'Kasus baru besok.') : t(`Weekly challenge returns in ${7 - day + p.week!} days.`, `Tantangan mingguan kembali dalam ${7 - day + p.week!} hari.`)}</p>`}
 <a href="#simulation">${t('Simulation · An oil supply shock', 'Simulasi · Gangguan pasokan minyak')} →</a></div>
 </section><section><h2>${t('First attempts', 'Percobaan pertama')}</h2>
 <p>${t('Correct answers on new cases. Difficulty changes with rank.', 'Jawaban benar pada kasus baru. Kesulitan berubah sesuai peringkat.')}</p>
 <div class="learnReport"><div>${t('Last 30 days', '30 hari terakhir')}<strong data-fresh-score>${fmt(recent)}</strong></div><div>${t('Previous 30 days', '30 hari sebelumnya')}<strong>${fmt(previous)}</strong></div></div>
 </section>
 <section><h2>${t('Repeat practice', 'Latihan ulang')}</h2>
 <p>${t('Latest scored retry per case. A different lesson case counts as a first attempt.', 'Hasil ulang terakhir yang dinilai per kasus. Kasus pelajaran yang berbeda dihitung sebagai percobaan pertama.')}</p>
 <div class="learnReport"><div>${t('Last 30 days', '30 hari terakhir')}<strong data-repeat-score>${fmt(repeats(p, day))}</strong></div><div>${t('Previous 30 days', '30 hari sebelumnya')}<strong>${fmt(repeats(p, day - 30))}</strong></div></div>
 </section>
 <section><h2>${t('Story difficulty', 'Kesulitan cerita')}</h2>
 <label>${t('Reading level', 'Tingkat bacaan')}<select data-depth><option value="">${t('Automatic', 'Otomatis')} · ${rank}</option>${ranks.map((r, i) => `<option value="${i}" ${p.depth === i ? 'selected' : ''}>${t(...r)}</option>`).join('')}</select></label>
 <p>${t('XP rewards practice. Ranks depend on solving problems and applying what you learned after a break. Placement gives a starting estimate.', 'XP menghargai latihan. Peringkat ditentukan oleh pemecahan masalah dan penerapan setelah jeda. Tes awal memberi perkiraan level.')}</p>
 <button class="pill" data-toggle-learning aria-pressed="${p.active}">${p.active ? t('Pause learning', 'Jeda pembelajaran') : t('Start adaptive stories', 'Mulai cerita adaptif')}</button></section>
 <section><h2>${t('Learning data', 'Data pembelajaran')}</h2>
 <p data-storage-status role="status"></p>
 <button class="pill" data-save-learning></button>
 <button class="plain" data-reset-learning>${t('Reset learning progress', 'Atur ulang kemajuan belajar')}</button>
 </section></div>`,
    )
    status()
    root
      .querySelector('[data-open-saving]')
      ?.addEventListener('click', () =>
        root.querySelector<HTMLElement>('[data-save-learning]')?.focus(),
      )
    const depth = root.querySelector<HTMLSelectElement>('[data-depth]')!
    depth.onchange = () => {
      change({
        ...current(),
        active: !current().paused,
        depth: depth.value === '' ? null : Number(depth.value),
      })
      redraw()
      root.querySelector<HTMLElement>('[data-depth]')?.focus()
    }
    root.querySelector<HTMLButtonElement>('[data-save-learning]')!.onclick = () =>
      void write(copy ? 'stop' : 'save')
    root.querySelector<HTMLButtonElement>('[data-toggle-learning]')!.onclick = () => {
      change({ ...current(), active: !current().active, paused: current().active })
      redraw()
      root.querySelector<HTMLElement>('[data-toggle-learning]')?.focus()
    }
    root.querySelector<HTMLButtonElement>('[data-reset-learning]')!.onclick = async () => {
      if (
        !window.confirm(
          t(
            'Erase geopolitics progress, including the saved copy?',
            'Hapus kemajuan geopolitik termasuk salinan tersimpan?',
          ),
        )
      )
        return
      if (saving) return
      await write('reset')
      if (copy) return
      series.reset()
      unfinished = placementReview = undefined
      focus = undefined
      tested.clear()
      duration = 7
      policy = 0
      set(fresh())
      dirty = false
      result = undefined
      round = undefined
      redraw()
    }
  }
  function makeRound(hash: string): Round | undefined {
    const p = current(),
      day = today()
    const practice = hash === '#check' && focus ? relatedCase(focus.story) : undefined
    const ids = practice
      ? [practice.id]
      : weekly(p, day, hash === '#check' ? focus?.skill : undefined).slice(
          0,
          hash === '#weekly' ? 3 : 1,
        )
    if (hash === '#challenge' && !ready(p, day)) return
    if (hash === '#placement' && (p.placement !== null || Object.keys(p.cases).length)) return
    if (hash === '#placement' && unfinished) return unfinished
    if (hash === '#weekly' && (ids.length < 3 || (p.week !== null && day - p.week < 7))) return
    const questions = practice
      ? [practice]
      : hash === '#placement'
        ? placement
        : hash === '#challenge'
          ? trialTasks(p.rank, day)
          : ids.map((i) => cases[i])
    if (!questions.length) return
    return {
      hash,
      ids,
      questions,
      field: practice ? focus?.skill : undefined,
      unscored: practice && p.cases[practice.id]?.last >= day,
      rank: p.rank,
      day,
      index: 0,
      answers: [],
      flip: questions.map(() => Math.random() < 0.5),
    }
  }
  function applyCase(sheet: Sheet, r: Round) {
    const problem = application(r.rank, r.day)
    const done = r.outcome !== undefined
    const title = t('Rank challenge', 'Tantangan peringkat')
    const feedback: Pair = r.outcome
      ? ['Challenge passed · +100 XP', 'Tantangan tuntas · +100 XP']
      : ['Try a new case tomorrow', 'Coba kasus baru besok']
    sheet(
      title,
      `<section class="learnCase">
 <div class="learnCounter"><strong>${t(...ranks[r.rank])}</strong> <span>4 / 4</span></div>
 <p>${t('Hypothetical case · Enter a whole number and choose one answer', 'Kasus hipotetis · Masukkan bilangan bulat dan pilih satu jawaban')}</p>
 <h2 tabindex="-1">${t(...problem.context)}</h2>
 <label>${t(...problem.unit)}<input data-quantity inputmode="numeric" maxlength="4" autocomplete="off" ${done ? 'disabled' : ''}></label>
 ${problem.options.map((option, i) => `<button data-decision="${i}" aria-pressed="${r.decision === i}" ${done ? 'disabled' : ''}>${t(...option)}</button>`).join('')}
 ${
   done
     ? `<div tabindex="-1" data-feedback><strong>${t(...feedback)}</strong><p>${t(...problem.options[problem.decision])}. ${t(...problem.reason)}</p></div>
 <button data-next-case class="solid">${t('See progress', 'Lihat kemajuan')}</button>`
     : `<button data-submit-application class="solid" disabled>${t('Check my answer', 'Periksa jawaban')}</button>
 <a class="plain" href="#progress">${t('Leave exercise', 'Keluar dari latihan')}</a>`
 }
 </section>`,
    )
    const input = root.querySelector<HTMLInputElement>('[data-quantity]')!
    input.value = r.quantity ?? ''
    if (done) {
      root.querySelector<HTMLButtonElement>('[data-next-case]')!.onclick = () => {
        result = feedback
        round = undefined
        go('#progress')
      }
      return
    }
    const submit = root.querySelector<HTMLButtonElement>('[data-submit-application]')!
    const choices = root.querySelectorAll<HTMLButtonElement>('[data-decision]')
    const update = () => {
      r.quantity = input.value.trim()
      submit.disabled = !/^\d{1,4}$/.test(r.quantity) || r.decision === undefined
      choices.forEach((button, i) => button.setAttribute('aria-pressed', String(r.decision === i)))
    }
    input.oninput = update
    choices.forEach((button, i) => {
      button.onclick = () => {
        r.decision = i
        update()
      }
    })
    update()
    submit.onclick = () => {
      if (r !== round || r.outcome !== undefined || submit.disabled || r.decision === undefined)
        return
      const p = current(),
        day = today()
      if (r.day !== day || r.rank !== p.rank || !ready(p, day)) {
        round = undefined
        result = [
          'This case expired. Start a new challenge.',
          'Kasus ini kedaluwarsa. Mulai tantangan baru.',
        ]
        go('#progress')
        return
      }
      const after = graduate(p, day, true, {
        day,
        rank: r.rank,
        quantity: Number(r.quantity),
        decision: r.decision,
      })
      r.outcome = after.rank !== p.rank || after.complete
      change(after)
      redraw()
      root.querySelector<HTMLElement>('[data-feedback]')?.focus()
    }
  }
  function play(sheet: Sheet, r: Round) {
    const { hash, ids, index, questions, answers, flip } = r
    if (index === questions.length && hash === '#challenge') return applyCase(sheet, r)
    const item = questions[index]
    const placing = hash === '#placement',
      challenge = hash === '#challenge'
    const answered = answers.length > index
    const options = flip[index] ? [item.distractor, item.answer] : [item.answer, item.distractor]
    const title: Pair = placing
      ? ['Find your level', 'Cek levelmu']
      : challenge
        ? ['Rank challenge', 'Tantangan peringkat']
        : hash === '#weekly'
          ? ['Weekly challenge', 'Tantangan mingguan']
          : ['Quick check', 'Latihan singkat']
    const label = placing
      ? t('Starting estimate', 'Perkiraan awal')
      : challenge
        ? t(...ranks[r.rank])
        : t(...fields[r.field ?? ids[index] % 7])
    sheet(
      t(...title),
      `<section class="learnCase"><div class="learnCounter"><strong>${label}</strong> <span>${index + 1} / ${questions.length + Number(challenge)}</span></div>
 <p>${t('Hypothetical case', 'Kasus hipotetis')}${challenge ? t(' · Three cases and a final decision', ' · Tiga kasus dan satu keputusan akhir') : placing ? t(' · Results after all five answers', ' · Hasil setelah lima jawaban') : r.unscored ? t(' · Practice only', ' · Latihan tanpa skor') : r.field !== undefined ? t(' · Story practice', ' · Latihan cerita') : ''}</p>
 <h2 tabindex="-1">${t(...item.context)}</h2>
 ${options.map((option, i) => `<button data-answer="${i}" ${answered ? 'disabled' : ''} class="${answered && !placing && option === item.answer ? 'correct' : ''}"><span>${i ? 'B' : 'A'}</span>${t(...option)}</button>`).join('')}
 ${
   answered
     ? `<div tabindex="-1" data-feedback>${
         placing
           ? t('Answer saved for this set', 'Jawaban dicatat untuk tes ini')
           : `<strong>${answers[index] ? t('Correct', 'Benar') : t('Take another look', 'Coba tinjau kembali')}</strong>
 <p>${t(...item.reason)}</p><a href="#read=${item.story}">${t('Related story', 'Cerita terkait')} →</a>`
       }</div>
 <button data-next-case class="solid">${index + 1 === questions.length && !(challenge && answers.every(Boolean)) ? t('See progress', 'Lihat kemajuan') : t('Continue', 'Lanjutkan')}</button>`
     : ''
 }
 <a class="plain" href="#progress">${t('Leave exercise', 'Keluar dari latihan')}</a></section>`,
    )
    for (const button of root.querySelectorAll<HTMLButtonElement>('[data-answer]'))
      button.onclick = () => {
        if (answers.length !== index || round !== r) return
        const pass = options[Number(button.dataset.answer)] === item.answer
        answers.push(pass)
        if (challenge && !pass && answers.indexOf(false) === index)
          change(graduate(current(), r.day, false))
        if (!placing && !challenge && !r.unscored)
          change(attempt(current(), ids[index], pass, today()))
        if (answers.length === questions.length) {
          const score = answers.filter(Boolean).length
          const p = current()
          if (placing) {
            change(place(p, score, answers))
            unfinished = undefined
            placementReview = answers
          }
          if (hash === '#weekly') change({ ...p, week: today() })
        }
        redraw()
        root.querySelector<HTMLElement>('[data-feedback]')?.focus()
      }
    const next = root.querySelector<HTMLButtonElement>('[data-next-case]')
    if (next)
      next.onclick = () => {
        if (round !== r || r.index !== index) return
        if (++r.index < questions.length || (challenge && answers.every(Boolean))) {
          redraw()
          root.querySelector<HTMLElement>('.learnCase h2')?.focus()
          return
        }
        const score = answers.filter(Boolean).length
        result = r.unscored
          ? [
              'Practice only · Your first answer today still counts.',
              'Latihan tanpa skor · Jawaban pertamamu hari ini tetap dihitung.',
            ]
          : challenge
            ? [
                'Review the case and try a fresh challenge tomorrow.',
                'Tinjau kembali kasus dan coba tantangan baru besok.',
              ]
            : [
                `${score} of ${questions.length} correct · ${title[0]}`,
                `${score} dari ${questions.length} benar · ${title[1]}`,
              ]
        round = undefined
        go('#progress')
      }
  }
  let duration = 7,
    policy = 0
  const tested = new Set<number>()
  function simulation(sheet: Sheet) {
    const policies: Pair[] = [
      ['Wait for the route to reopen', 'Tunggu jalur dibuka kembali'],
      ['Lease a bypass · 2 million barrels a day', 'Sewa jalur lain · 2 juta barel per hari'],
      ['Release 20 million barrels from reserves', 'Keluarkan 20 juta barel dari cadangan'],
    ]
    sheet(
      t('A month without Hormuz', 'Sebulan tanpa Hormuz'),
      `<section class="learnCase">
 <p>${t('Hypothetical exercise · You advise an importer that needs 4 million barrels a day via Hormuz. Demand stays fixed. Your budget covers one intervention.', 'Latihan hipotetis · Kamu memberi saran kepada importir yang membutuhkan 4 juta barel per hari lewat Hormuz. Kebutuhan tetap. Anggaran cukup untuk satu tindakan.')}</p>
 <a href="#topic=routes&route=hormuz">${t('Inspect the strait on the globe', 'Lihat selat di globe')} →</a>
 <label>${t('Closure length', 'Durasi penutupan')}<select data-days>${[3, 7, 30].map((n) => `<option value="${n}" ${duration === n ? 'selected' : ''}>${n} ${t('days', 'hari')}</option>`).join('')}</select></label>
 <h2>${t('How would you respond?', 'Apa tindakanmu?')}</h2>
 ${policies.map((choice, i) => `<button data-policy="${i}" aria-pressed="${i === policy}">${t(...choice)}</button>`).join('')}
 <div data-impact aria-live="polite"></div>
 <a href="#progress">${t('Your progress', 'Kemajuanmu')} →</a></section>`,
    )
    function show() {
      const outcome = exposure(duration, 4, policy === 1 ? 2 : 0, policy === 2 ? 20 : 0)
      const { shortfall, affected } = outcome
      root.querySelector('[data-impact]')!.innerHTML =
        `<div class="learnHero"><h2>${t(`${shortfall} million barrels short`, `Kekurangan ${shortfall} juta barel`)}</h2>
 <progress max="${affected}" value="${affected - shortfall}" aria-label="${t('Demand covered', 'Kebutuhan terpenuhi')}"></progress>
 <p>${t(`${affected} million exposed · ${outcome.diverted} diverted · ${outcome.released} from reserves`, `${affected} juta terdampak · ${outcome.diverted} dialihkan · ${outcome.released} dari cadangan`)}</p></div>
 <p>${policy === 1 ? t('A bypass keeps working over time, but depends on transit agreements and spare capacity.', 'Jalur lain bisa terus digunakan, tetapi bergantung pada izin transit dan kapasitas tersisa.') : policy === 2 ? t('Stocks avoid transit negotiations, but each barrel used today leaves less for the next crisis.', 'Stok menghindari negosiasi transit, tetapi setiap barel yang dipakai mengurangi cadangan untuk krisis berikutnya.') : t('Waiting preserves funds but leaves every delayed shipment uncovered.', 'Menunggu menghemat anggaran, tetapi pasokan yang tertunda belum tergantikan.')}</p>
 <p>${tested.size < 2 ? t('Compare both interventions. Does your choice change after 30 days?', 'Bandingkan kedua tindakan. Apakah pilihanmu berubah setelah 30 hari?') : t('The bypass overtakes the reserve after ten days. The model assumes immediate access and ignores prices, so it cannot predict the real outcome.', 'Jalur lain melampaui cadangan setelah sepuluh hari. Model ini mengasumsikan akses langsung dan mengabaikan harga sehingga tidak bisa memprediksi hasil sebenarnya.')}</p>`
    }
    show()
    const days = root.querySelector<HTMLSelectElement>('[data-days]')!
    days.onchange = () => {
      duration = Number(days.value)
      show()
    }
    for (const b of root.querySelectorAll<HTMLButtonElement>('[data-policy]'))
      b.onclick = () => {
        policy = Number(b.dataset.policy)
        if (policy) tested.add(policy)
        const p = current()
        if (tested.size === 2 && !p.simulation) {
          change({ ...p, simulation: true, xp: p.xp + 50 })
          result = ['Oil simulation · +50 XP', 'Simulasi minyak · +50 XP']
        }
        for (const button of root.querySelectorAll('[data-policy]'))
          button.setAttribute('aria-pressed', String(button === b))
        show()
      }
  }
  function display(hash: string, sheet: Sheet, adaptive: boolean) {
    if (hash === '#curriculum')
      return sheet(
        t('Geopolitics · 30 levels', 'Geopolitik · 30 level'),
        curriculumList(current(), series.recommendation()),
      )
    if (hash === '#progress') {
      progress(sheet, adaptive)
      return
    }
    if (hash === '#simulation') {
      simulation(sheet)
      return
    }
    if (!round || round.hash !== hash) round = makeRound(hash)
    if (!round) {
      go('#progress')
      return
    }
    play(sheet, round)
  }
  return {
    series,
    display,
    summary,
    visit,
    current,
    focusSkill(skill: number, story: string) {
      if (round?.hash === '#check') round = undefined
      focus = { skill, story }
    },
    get busy() {
      return (
        !!root.querySelector('[data-lesson-story]') ||
        !!writing ||
        dirty ||
        !!unfinished?.answers.length ||
        !!round ||
        location.hash === '#simulation'
      )
    },
    leave(hash: string) {
      if (hash !== '#check') focus = undefined

      if (current().placement !== null || Object.keys(current().cases).length)
        unfinished = undefined
      else if (
        hash !== '#placement' &&
        round?.hash === '#placement' &&
        round.answers.length < placement.length
      )
        unfinished = round
      if (hash !== '#progress') result = undefined
      if (round && hash !== round.hash && !hash.startsWith('#read=')) round = undefined
    },
  }
}
