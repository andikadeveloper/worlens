import type { GeoPermissibleObjects } from 'd3-geo'
import type { AtlasPlace as Place, AtlasState } from './atlas-types.ts'
import type { ExploreTopic } from './explore-types.ts'
import type { NumericTopic } from '../../domain/src/index.ts'
import { say, localNumber } from './locale.ts'

type ClassTopic = 'population' | 'gdp' | 'oil' | 'nickel' | 'coal'
type Topic = ExploreTopic & Pick<NumericTopic, 'years' | 'source' | 'code' | 'url'>
export type ClassroomCatalog = Readonly<Record<ClassTopic, Topic>>
type Question =
  | [topic: ClassTopic, year: string, place: string]
  | [topic: ClassTopic, year: string, place: string, peer: string]
type Option = [id: string, label: string]
interface ClassroomData {
  readonly d3: Pick<
    typeof import('d3-geo'),
    'geoCentroid' | 'geoOrthographic' | 'geoPath' | 'geoGraticule'
  >
  readonly catalog: ClassroomCatalog
  readonly sample: boolean
}
interface ClassroomDeps {
  coreApi: {
    $(selector: '#classArt'): HTMLCanvasElement
    $(selector: '#classDownload'): HTMLAnchorElement
    $(selector: '#classInput'): HTMLInputElement
    $(selector: '#classCode' | '#classUrl'): HTMLTextAreaElement
    $(selector: '#classTopic' | '#classYear' | '#classPlace' | '#classPeer'): HTMLSelectElement
    $(selector: string): HTMLElement
    esc(text: string): string
    readonly places: readonly Place[]
    readonly byID: ReadonlyMap<string, Place>
    name(place: Place): string
    readonly a: Place | null
    readonly b: Place | null
    readonly profile: boolean
    readonly mode: string
    readonly m: { id: string }
    readonly period: string
  }
  globeApi: { lon: number; lat: number; invalidate(): void }
  readerApi: {
    reader: Pick<
      HTMLElement,
      'querySelector' | 'querySelectorAll' | 'insertAdjacentHTML' | 'innerHTML'
    >
    modal: Pick<HTMLDialogElement, 'close'>
    alph(a: Place, b: Place): number
    pretty(place: Place): string
    select(id: string, options: Option[], value: string, label: string): string
  }
  exploreApi: {
    num(place: Place, year: string, topic: Topic): number | undefined
    has(place: Place, year?: string, topic?: Topic): boolean
    join(rows: string[]): string
    link(url: string, label: string): string
    eyebrow(label: string): string
  }
  discoverApi: { visit(hash: string, focusId: string): void }
}
interface ClassroomLate {
  readonly atlasApi: {
    classMode: string
    dialog(kind: string, title: string, body: string): void
    state(): AtlasState
    write(push?: boolean, state?: AtlasState): void
    load(state: { classIndex: number } | null): void
  }
}

export function createClassroom(
  { d3, catalog, sample }: ClassroomData,
  { coreApi, globeApi, readerApi, exploreApi, discoverApi }: ClassroomDeps,
  late: ClassroomLate,
) {
  const { $, esc, places, byID, name } = coreApi
  const { invalidate } = globeApi
  const { reader, modal, alph, pretty, select } = readerApi
  const { num, has, join, link, eyebrow } = exploreApi
  const { visit } = discoverApi
  // Community lessons contain only ordered, dated references to the public catalog.
  const classTopics: ClassTopic[] = ['population', 'gdp', 'oil', 'nickel', 'coal']
  const classStarter = 'v1.nickel-2025-IDN.population-2025-IND-CHN.oil-2025-IDN-MYS'
  let classIndex = 0,
    classShown = false,
    classInvalid = false
  let draft: Question[] | null = null,
    classPresentation: Question[] = [],
    classChoice: [ClassTopic, string, string, string] = ['nickel', '2025', 'IDN', '']
  function isTopic(id: string): id is ClassTopic {
    return classTopics.some((topic) => topic === id)
  }
  function place(id: string) {
    const p = byID.get(id)
    if (!p) throw Error('Unknown classroom place')
    return p
  }
  function question(k: ClassTopic, y: string, x: string, z?: string): Question {
    return z ? [k, y, x, z] : [k, y, x]
  }
  const classPosition = () => ({ classIndex, classShown })
  const classroomEntry = () =>
    `<button class="sug" id="classroom">${say('Classroom', 'Ruang kelas')} <b>→</b></button>`
  const classCode = () =>
    'v1.' +
    getDraft()
      .map((row) => row.join('-'))
      .join('.')
  const classView = ([k, y, x, z]: Question) =>
    `#topic=${k}&year=${y}&country=${x}${z ? '&vs=' + z : ''}`
  function parseLesson(code: string): Question[] | null {
    if (code.length > 200 || !code.startsWith('v1.')) return null
    const parts = code.slice(3).split('.')
    if (parts.length > 8) return null
    const plan: Question[] = []
    for (const part of parts) {
      if (!/^[a-z]+-\d{4}-[A-Z]{3}(-[A-Z]{3})?$/.test(part)) return null
      const [k, y, ...ids] = part.split('-')
      if (!isTopic(k) || !catalog[k]?.years.includes(y) || ids[0] === ids[1]) return null
      if (!ids.every((id) => byID.has(id) && has(place(id), y, catalog[k]))) return null
      plan.push(question(k, y, ids[0], ids[1]))
    }
    return plan
  }
  function getDraft() {
    return (draft ??= parseLesson(classStarter) || [])
  }
  function loadClassroom(s?: { classIndex?: unknown; classShown?: unknown } | null) {
    late.atlasApi.classMode = ''
    classInvalid = false
    const hash = location.hash
    if (!/^#(classroom|lesson)(?:$|[=&])/.test(hash)) return
    const plan = hash.startsWith('#lesson=') && parseLesson(hash.slice(8))
    if (!plan) {
      classInvalid = hash !== '#classroom'
      late.atlasApi.classMode = '#classroom'
      if (classInvalid) history.replaceState(null, '', late.atlasApi.classMode)
      return '#topic=population'
    }
    classPresentation = plan
    late.atlasApi.classMode = hash
    classIndex =
      typeof s?.classIndex === 'number' &&
      Number.isInteger(s.classIndex) &&
      s.classIndex >= 0 &&
      s.classIndex < plan.length
        ? s.classIndex
        : 0
    classShown = s?.classShown === true
    return classView(plan[classIndex])
  }
  function classOpen(hash: string) {
    modal.close()
    late.atlasApi.write(false, { ...late.atlasApi.state(), id: document.activeElement?.id ?? null })
    history.pushState(null, '', hash)
    late.atlasApi.load(null)
    late.atlasApi.write()
  }
  function showClassroom() {
    if (sample) classOpen('#classroom')
  }
  function classLabel(k: ClassTopic) {
    return {
      population: say('Population', 'Penduduk'),
      gdp: say('GDP', 'PDB'),
      oil: say('Crude oil production', 'Produksi minyak mentah'),
      nickel: say('Nickel mine production', 'Produksi tambang nikel'),
      coal: say('Coal production', 'Produksi batu bara'),
    }[k]
  }
  function classUnit(k: ClassTopic) {
    return {
      population: say('people', 'orang'),
      gdp: 'USD',
      oil: say('barrels/day', 'barel/hari'),
      nickel: say('tonnes', 'ton'),
      coal: say('tonnes', 'ton'),
    }[k]
  }
  function classQuestion([k, y, x, z]: Question) {
    const target = name(place(x))
    const unit = classUnit(k)
    return z
      ? say(
          `In ${y}, was the figure higher in ${target} or ${name(place(z))}, or were they equal?`,
          `Pada ${y}, mana yang lebih tinggi: ${target} atau ${name(place(z))}? Atau sama?`,
        )
      : say(
          `Find ${target} on the globe. What would you predict for ${y} (${unit})?`,
          `Temukan ${target} di globe. Berapa perkiraanmu untuk ${y} (${unit})?`,
        )
  }
  function classEvidence([k, y, ...ids]: Question) {
    const t = catalog[k]
    const unit = classUnit(k)
    const note = {
      population: say(
        'Midyear residents, regardless of citizenship.',
        'Penduduk pertengahan tahun, terlepas dari kewarganegaraan.',
      ),
      gdp: say(
        'Current US dollars, not adjusted for inflation or population.',
        'Dolar AS harga berlaku, tanpa penyesuaian inflasi atau jumlah penduduk.',
      ),
      nickel: say(
        'Nickel content of mined ore, not the weight of the ore.',
        'Kandungan nikel hasil tambang, bukan berat bijih.',
      ),
      coal: say(
        'Coal mined, not coal consumed. Coverage varies by year.',
        'Batu bara yang ditambang, bukan konsumsi. Cakupan berbeda tiap tahun.',
      ),
      oil: say(
        'Daily average including lease condensate, not reserves.',
        'Rata-rata harian termasuk kondensat, bukan cadangan.',
      ),
    }[k]
    const source = t.code
      ? `World Bank · WDI · ${t.code} · CC BY 4.0`
      : t.source + (k === 'nickel' ? ' · MCS 2026' : ' · International Energy Statistics')
    const rows = ids.map((id) => {
      const p = place(id)
      const value = num(p, y, t)
      if (value === undefined) throw Error('Missing classroom observation')
      const n = value * (['oil', 'coal'].includes(k) ? 1000 : 1)
      const estimate =
        ['population', 'coal'].includes(k) ||
        (k === 'nickel' && (y === '2025' || (y === '2024' && id === 'CHN')))
      const number = (Number(n.toFixed(2)) === n ? '' : '≈ ') + localNumber(n, 2)
      const unitLabel = unit + (estimate ? say(' · estimate', ' · estimasi') : '')
      return { p, n, label: `${number} ${unitLabel}`, number, unitLabel }
    })
    return { rows, source, note, url: t.url }
  }
  function classDiscussion(topic: ClassTopic) {
    return {
      population: say(
        'What else would you need to calculate population density?',
        'Data apa lagi yang dibutuhkan untuk menghitung kepadatan penduduk?',
      ),
      gdp: say(
        'Could two places with the same GDP have different GDP per person?',
        'Bisakah dua wilayah dengan PDB yang sama memiliki PDB per kapita yang berbeda?',
      ),
      oil: say(
        'How would you turn a daily average into an annual total?',
        'Bagaimana cara mengubah rata-rata harian menjadi jumlah setahun?',
      ),
      nickel: say(
        'If the ore grade fell, would the same amount of ore contain more or less nickel?',
        'Jika kadar nikel turun, apakah berat bijih yang sama mengandung lebih banyak atau lebih sedikit nikel?',
      ),
      coal: say(
        'How could a place use more coal than it mines?',
        'Bagaimana suatu wilayah bisa memakai lebih banyak batu bara daripada yang ditambangnya?',
      ),
    }[topic]
  }
  function classAnswer(row: Question) {
    const { rows, source, note, url } = classEvidence(row)
    const high = Math.max(...rows.map((r) => r.n))
    const equal = rows.length === 2 && rows[0].n === rows[1].n
    return `<div class="classEvidence">${eyebrow(classLabel(row[0]) + ' · ' + row[1])}
    ${join(rows.map(({ p, n, label }) => `<div class="classFigure"><b>${pretty(p)}</b>${rows.length > 1 && n === high && !equal ? say(' · higher', ' · lebih tinggi') : ''}<strong>${esc(label)}</strong></div>`))}
    ${equal ? say('Both figures are equal.', 'Kedua angka sama.') : ''}
    <p>${esc(note)}</p><small>${say('Source', 'Sumber')}: ${link(url, source)}</small>
    <p class="classDiscuss"><b>${say('Discuss', 'Diskusikan')}:</b> ${classDiscussion(row[0])}</p></div>`
  }
  function classEditor() {
    const [k, y, x, z] = classChoice,
      t = catalog[k]
    const classPlan = getDraft()
    const opts: Option[] = places
      .filter((p) => /^[A-Z]{3}$/.test(p.id) && has(p, y, t))
      .sort(alph)
      .map((p) => [p.id, name(p)])
    const field = (label: string, id: string, options: Option[], value: string) => {
      const picker = select(id, options, value, label)
      const text = options.find(([key]) => key === value)?.[1] || ''
      return `<label>${label}<span class="selectField classPicker"><span aria-hidden="true">${esc(text)}</span>${picker}</span></label>`
    }
    const empty = !classPlan.length
    return `${eyebrow(say('Classroom · Teacher notebook', 'Ruang kelas · Buku guru'))}<h1>${say('Build a lesson', 'Susun pelajaran')}</h1>
  <p>${say('Try the starter lesson or build your own. Ask for predictions aloud, then reveal the evidence. No student data is collected.', 'Coba contoh ini atau susun sendiri. Minta siswa menebak secara lisan, lalu tampilkan datanya. Tidak ada data siswa yang dikumpulkan.')}</p>
  ${classInvalid ? `<p id="classError" role="alert">${classWarning()}</p>` : ''}
  <div class="classColumns"><div><div class="classFields">
  ${field(
    say('Topic', 'Topik'),
    'classTopic',
    classTopics.map((id) => [id, classLabel(id)]),
    k,
  )}
  ${field(
    say('Year', 'Tahun'),
    'classYear',
    t.years.map((v) => [v, v]),
    y,
  )}
  ${field(say('Place', 'Wilayah'), 'classPlace', opts, x)}
  ${field(say('Compare with', 'Bandingkan dengan'), 'classPeer', [['', say('Globe only', 'Globe saja')], ...opts.filter((o) => o[0] !== x)], z)}
  <p id="classChoiceText" aria-live="polite">${esc(classQuestion(classChoice))}</p>
  <button class="pill" id="classAdd" ${classPlan.length >= 8 ? 'disabled' : ''}>+ ${say('Add question', 'Tambah soal')}</button>
  <small>${say('Only places with a reading for this year are listed.', 'Hanya wilayah dengan data pada tahun ini yang ditampilkan.')}</small></div>
  </div><div><div class="split"><h2>${say('Questions', 'Soal')} · ${classPlan.length}/8</h2><button class="plain" id="classClear">${empty ? say('Use starter', 'Pakai contoh') : say('Clear all', 'Hapus semua')}</button></div>
  <ol id="classList">${join(classPlan.map(([id, year, ...ids], i) => `<li><div><div>${esc(classLabel(id))} · ${year}<br><b>${ids.map((code) => pretty(place(code))).join(' / ')}</b></div><div class="btns"><button data-up="${i}" aria-label="${say('Move up', 'Naikkan')} ${i + 1}" ${i ? '' : 'disabled'}>↑</button><button data-drop="${i}" aria-label="${say('Remove', 'Hapus')} ${i + 1}">×</button></div></div></li>`))}</ol>
  <div class="btns"><button id="classStart" class="solid" ${empty ? 'disabled' : ''}>${say('Present lesson', 'Mulai presentasi')} →</button><button id="classShare" class="pill" ${empty ? 'disabled' : ''}>${say('Share lesson', 'Bagikan pelajaran')}</button></div>
    <div class="btns"><button class="plain" id="classPrint" ${empty ? 'disabled' : ''}>${say('Print worksheet', 'Cetak lembar kerja')}</button><button class="plain" id="classKey" ${empty ? 'disabled' : ''}>${say('Print answer key', 'Cetak kunci jawaban')}</button></div></div></div>
  <div class="classImport"><label>${say('Open a lesson code', 'Buka kode pelajaran')}<input id="classInput" type="text" placeholder="Lesson#lesson=…" maxlength="240" autocomplete="off" spellcheck="false"></label><button id="classOpen" class="pill">${say('Open lesson', 'Buka pelajaran')}</button><span id="classInputError" role="alert"></span></div>`
  }
  function classBindEditor() {
    const classPlan = getDraft()
    const update = (id: string) => {
      const y = window.scrollY
      renderClassroom()
      const target = document.getElementById(id)
      if (target?.matches(':disabled')) {
        $('#classAdd:enabled, #classStart:enabled')?.focus()
        return
      }
      target?.focus({ preventScroll: true })
      scrollTo(0, y)
    }
    const fields = ['classTopic', 'classYear', 'classPlace', 'classPeer'] as const
    for (const id of fields)
      $(`#${id}`).onchange = () => {
        const k = $('#classTopic').value
        let y = $('#classYear').value,
          x = $('#classPlace').value,
          z = $('#classPeer').value
        if (!isTopic(k)) return
        const t = catalog[k]
        if (!t.years.includes(y)) y = t.years[t.years.length - 1]
        if (!has(place(x), y, t))
          x = places.filter((p) => has(p, y, t) && /^[A-Z]{3}$/.test(p.id)).sort(alph)[0].id
        if (z === x || (z && !has(place(z), y, t))) z = ''
        classChoice = [k, y, x, z]
        update(id)
      }
    $('#classAdd').onclick = () => {
      classPlan.push(question(...classChoice))
      update('classAdd')
    }
    $('#classClear').onclick = () => {
      draft = classPlan.length ? [] : parseLesson(classStarter)
      update('classClear')
    }
    $('#classList').onclick = (e) => {
      if (!(e.target instanceof window.Element)) return
      const d = e.target.closest('button')?.dataset
      if (!d) return
      if (d.drop != null) classPlan.splice(+d.drop, 1)
      else if (d.up != null) classPlan.splice(+d.up - 1, 0, ...classPlan.splice(+d.up, 1))
      update('classStart')
    }
    $('#classPrint').onclick = () => classPrint(false)
    $('#classKey').onclick = () => classPrint(true)
    $('#classShare').onclick = classShare
    $('#classOpen').onclick = () => {
      const text = $('#classInput').value.trim(),
        prefix = 'Lesson#lesson='
      if (!text.startsWith(prefix) || !parseLesson(text.slice(prefix.length))) {
        $('#classInputError').textContent = classWarning()
        return
      }
      classOpen(text.slice('Lesson'.length))
    }
    $('#classStart').onclick = () => classOpen('#lesson=' + classCode())
  }
  function classSlide() {
    const row = classPresentation[classIndex]
    return `<div class="split">${eyebrow(`${say('Question', 'Soal')} ${classIndex + 1} / ${classPresentation.length}`)}<button class="plain" id="classShare">${say('Share', 'Bagikan')}</button><button class="plain" id="classEdit">${say('Edit lesson', 'Ubah pelajaran')}</button></div>
  <h2 id="classQuestion">${esc(classLabel(row[0]))} · ${esc(classQuestion(row))}</h2>
  <div class="btns">${[coreApi.a, coreApi.b]
    .filter((p) => p !== null)
    .map((p) => `<button class="plain" data-center="${p.id}">◎ ${pretty(p)}</button>`)
    .join('')}</div>
  <div class="btns"><button class="pill" id="classPrev" ${classIndex ? '' : 'disabled'}>${say('Previous', 'Kembali')}</button>
  <button class="solid" id="classReveal">${classShown ? say('Hide answer', 'Tutup jawaban') : say('Reveal answer', 'Lihat jawaban')}</button>
  <button class="pill" id="classNext">${classIndex === classPresentation.length - 1 ? say('Finish', 'Selesai') : say('Next', 'Lanjut')}</button></div>
  ${classShown ? `<div id="classAnswer" tabindex="-1">${classAnswer(row)}<div class="btns"><button class="pill" id="classFact">${say('Share fact PNG', 'Bagikan fakta PNG')}</button><button class="plain" id="classExplore">${say('Explore in atlas', 'Buka di atlas')} →</button></div></div>` : ''}
  ${document.fullscreenEnabled ? '<button class="plain" id="classProject"></button><span id="classProjectStatus" role="status"></span>' : ''}`
  }
  function classBindSlide() {
    // Only Edit and Finish copy the presented lesson into the in-memory draft.
    const edit = () => {
      draft = classPresentation.slice()
      showClassroom()
    }
    $('#classEdit').onclick = edit
    $('#classShare').onclick = classShare
    const step = (i: number) => {
      if (i === classPresentation.length) return edit()
      late.atlasApi.load({ classIndex: i })
      late.atlasApi.write()
    }
    $('#classNext').onclick = () => step(classIndex + 1)
    $('#classPrev').onclick = () => step(classIndex - 1)
    $('#classReveal').onclick = () => {
      classShown = !classShown
      renderClassroom()
      $(classShown ? '#classAnswer' : '#classReveal').focus()
      late.atlasApi.write()
    }
    for (const btn of reader.querySelectorAll<HTMLButtonElement>('[data-center]'))
      btn.onclick = () => {
        if (!btn.dataset.center) return
        ;[globeApi.lon, globeApi.lat] = d3.geoCentroid(place(btn.dataset.center).f)
        invalidate()
      }
    if ($('#classProject')) {
      classProjectionLabel()
      $('#classProject').onclick = async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen()
          else await document.documentElement.requestFullscreen()
        } catch {
          $('#classProjectStatus').textContent = say(
            'Full screen unavailable. Use the browser’s presentation mode.',
            'Layar penuh tidak tersedia. Gunakan mode presentasi peramban.',
          )
        }
      }
    }
    if (classShown) $('#classFact').onclick = () => classFact(classPresentation[classIndex])
    if (classShown)
      $('#classExplore').onclick = () =>
        visit(classView(classPresentation[classIndex]), 'classExplore')
  }
  function renderClassroom() {
    const editing = late.atlasApi.classMode === '#classroom'
    document.body.classList.toggle('inClass', !!late.atlasApi.classMode)
    document.body.classList.toggle('classEditing', editing)
    if (!late.atlasApi.classMode) {
      // Never silently switch a share, profile or missing observation to a raw amount.
      if (
        coreApi.a &&
        !coreApi.profile &&
        coreApi.mode === 'output' &&
        isTopic(coreApi.m.id) &&
        has(coreApi.a) &&
        (!coreApi.b || has(coreApi.b))
      ) {
        const target = reader.querySelector('.pair,.lede')
        if (target) {
          target.insertAdjacentHTML(
            'afterend',
            `<button id="classFact" class="plain">${say('Square fact PNG', 'PNG fakta persegi')} →</button>`,
          )
          $('#classFact').onclick = () => {
            if (coreApi.a && isTopic(coreApi.m.id))
              classFact(question(coreApi.m.id, coreApi.period, coreApi.a.id, coreApi.b?.id))
          }
        }
      }
      return false
    }
    reader.innerHTML = `<div id="classDesk" lang="${document.documentElement.lang}">${editing ? classEditor() : classSlide()}</div>`
    if (editing) classBindEditor()
    else classBindSlide()
    return true
  }

  function classWarning() {
    return say(
      'Invalid lesson. Check the code and use the same atlas edition.',
      'Pelajaran tidak valid. Periksa kode dan gunakan edisi atlas yang sama.',
    )
  }
  function classShare() {
    const online = ['http:', 'https:'].includes(location.protocol)
    const field = (key: 'Url' | 'Code', label: string) =>
      `<label>${label}<textarea readonly id="class${key}" rows="3"></textarea></label><button class="pill" id="classCopy${key}">${say('Copy', 'Salin')} ${label.toLowerCase()}</button>`
    late.atlasApi.dialog(
      'classShare',
      say('Share lesson', 'Bagikan pelajaran'),
      `<div class="classSharing" lang="${document.documentElement.lang}"><p>${say('Opens at question one with answers hidden. Only topics, years and place codes are shared.', 'Dimulai dari soal pertama tanpa jawaban. Hanya topik, tahun, dan kode wilayah yang dibagikan.')}</p>
  ${online ? field('Url', say('Lesson link', 'Tautan pelajaran')) : ''}
  <p>${say('Offline: send this code with the atlas file. Paste it in Classroom.', 'Luring: kirim kode ini bersama berkas atlas. Tempelkan di Ruang kelas.')}</p>
  ${field('Code', say('Lesson code', 'Kode pelajaran'))}<p role="status" id="classCopyStatus"></p></div>`,
    )
    const hash =
      late.atlasApi.classMode === '#classroom' ? '#lesson=' + classCode() : late.atlasApi.classMode
    const bind = (key: 'Url' | 'Code', value: string) => {
      const input = $(`#class${key}`)
      input.value = value
      $('#classCopy' + key).onclick = async () => {
        const status = $('#classCopyStatus')
        input.select()
        try {
          await navigator.clipboard.writeText(value)
          status.textContent = say('Copied.', 'Tersalin.')
        } catch {
          status.textContent = say(
            'Text selected. Use your browser’s Copy command.',
            'Teks dipilih. Gunakan perintah Salin pada peramban.',
          )
        }
      }
    }
    if (online)
      bind(
        'Url',
        location.origin + location.pathname + '?lang=' + document.documentElement.lang + hash,
      )
    bind('Code', 'Lesson' + hash)
  }

  function classPrint(key: boolean) {
    $('#classSheet')?.remove()
    reader.insertAdjacentHTML(
      'beforeend',
      `<section id="classSheet" lang="${document.documentElement.lang}"><h1>Worlens · ${key ? say('Answer key', 'Kunci jawaban') : say('Worksheet', 'Lembar kerja')}</h1>
  <p>${say('Use the globe to predict each reading. Give a reason and check the units.', 'Gunakan globe untuk memperkirakan setiap angka. Berikan alasan dan periksa satuannya.')}</p>
  <ol>${join(getDraft().map((row) => `<li><b>${esc(classLabel(row[0]))}</b> · ${esc(classQuestion(row))}${key ? classAnswer(row) : '<div class="classWrite"></div>'}</li>`))}</ol></section>`,
    )
    window.print()
  }
  function classProjectionLabel() {
    const button = $('#classProject')
    if (button)
      button.textContent = document.fullscreenElement
        ? say('Exit full screen', 'Keluar layar penuh')
        : say('Full screen', 'Layar penuh')
  }
  if (sample) document.addEventListener('fullscreenchange', classProjectionLabel)

  // The reader's landscape card is single-place and assumes a world share.
  // This square card uses the same geography and number formatter but can pair
  // two observations, including a reported zero and independent estimate flags.
  function classFact(row: Question) {
    const [k, year] = row
    const { rows, source, note, url } = classEvidence(row)
    const title = classLabel(k),
      lang = document.documentElement.lang
    const caption = [
      title,
      year,
      ...rows.flatMap((r) => [name(r.p), r.label]),
      note,
      source,
      url,
    ].join(' · ')
    late.atlasApi.dialog(
      'classFact',
      say('Share a fact', 'Bagikan fakta'),
      `<div class="classSharing" lang="${lang}"><canvas id="classArt" width="1200" height="1200" role="img" aria-label="${esc(caption)}"></canvas><a id="classDownload" class="solid" download="worlens-${row.join('-')}-${lang}.png">${say('Download PNG', 'Unduh PNG')} · 1200 × 1200</a><small>${esc(caption)}</small></div>`,
    )
    const canvas = $('#classArt'),
      context = canvas.getContext('2d')
    if (!context) return
    const g = context
    const paper = '#faf8f2',
      green = '#145b4e',
      ink = '#183735',
      copper = '#a34121'
    function rect(x: number, y: number, w: number, h: number, color: string) {
      g.fillStyle = color
      g.fillRect(x, y, w, h)
    }
    function type(
      text: string,
      x: number,
      y: number,
      size: number,
      width: number,
      color = ink,
      font = 'Arial, sans-serif',
    ) {
      g.font = `${size}px ${font}`
      const measured = g.measureText(text).width
      if (measured > width) g.font = `${Math.floor((size * width) / measured)}px ${font}`
      g.fillStyle = color
      g.fillText(text, x, y, width)
    }
    function worldAt(p: Place, x: number, y: number, r: number) {
      const center = d3.geoCentroid(p.f)
      const projection = d3
        .geoOrthographic()
        .translate([x, y])
        .scale(r)
        .rotate([-center[0], -center[1]])
      const path = d3.geoPath(projection, g)
      function fill(shape: GeoPermissibleObjects, color: string) {
        g.beginPath()
        path(shape)
        g.fillStyle = color
        g.fill()
      }
      fill({ type: 'Sphere' }, '#1c414a')
      g.beginPath()
      path(d3.geoGraticule().step([20, 20])())
      g.strokeStyle = '#48717a'
      g.lineWidth = 1.5
      g.stroke()
      for (const place of places) fill(place.f, '#9cc7b8')
      fill(p.f, '#ffb26a')
      g.beginPath()
      g.arc(x, y, 7, 0, Math.PI * 2)
      g.fillStyle = '#ffb26a'
      g.fill()
      g.lineWidth = 3
      g.strokeStyle = ink
      g.stroke()
    }
    const serif = 'Georgia, serif'
    rect(0, 0, 1200, 1200, paper)
    rect(0, 0, 1200, 137, ink)
    type('Worlens', 64, 91, 65, 620, paper, serif)
    type(year, 995, 91, 61, 155, '#ffb26a')
    type(title, 64, 245, 80, 1072, ink, serif)
    rect(64, 286, 1072, 2, '#b9cbc0')
    const pair = rows.length === 2,
      peak = Math.max(...rows.map((r) => r.n))
    rows.forEach(({ p, n, number, unitLabel }, i) => {
      const top = pair ? 310 + 285 * i : 365,
        width = pair ? 780 : 665
      const color = i ? copper : green
      worldAt(p, pair ? 1012 : 945, top + (pair ? 118 : 190), pair ? 112 : 186)
      type(name(p), 64, top + (pair ? 64 : 98), pair ? 54 : 69, width, ink, serif)
      type(number, 64, top + (pair ? 151 : 230), pair ? 88 : 106, width, color, serif)
      type(unitLabel, 64, top + (pair ? 202 : 298), pair ? 40 : 46, width, color)
      if (pair) {
        rect(64, top + 233, width, 14, '#dae3db')
        if (peak > 0) rect(64, top + 233, (width * n) / peak, 14, color)
      }
    })
    rect(0, 897, 1200, 303, '#e6eee6')
    type(note, 64, 980, 40, 1072, ink)
    type(`${say('Source', 'Sumber')}: ${source}`, 64, 1065, 36, 1072, green)
    type(url, 64, 1128, 32, 1072, '#3f5a57')
    $('#classDownload').href = canvas.toDataURL('image/png')
  }

  return {
    get classIndex() {
      return classIndex
    },
    classPosition,
    classroomEntry,
    loadClassroom,
    classOpen,
    showClassroom,
    renderClassroom,
  }
}
