import type { NumericTopic } from '../../domain/src/index.ts'
import type { AtlasPlace as Place, AtlasState, Story as ActiveStory } from './atlas-types.ts'
import type { ExploreTopic, Passage } from './explore-types.ts'
import { say } from './locale.ts'

type StoryId = ActiveStory['id']
type Step = ActiveStory['step']
type Choice = ActiveStory['choice']
type Camera = [longitude: number, latitude: number, zoom: number]
type NumericKey = 'nickel' | 'nickel-reserves' | 'gdp' | 'gdp-per-capita' | 'oil' | 'population'
type Topic = ExploreTopic & Pick<NumericTopic, 'url'>
export type StoryCatalog = Record<
  NumericKey,
  Pick<NumericTopic, 'rows' | 'world' | 'terms' | 'code'> & Topic
> & { routes: Topic }
interface StoryData {
  readonly catalog: StoryCatalog
  readonly routes: readonly Passage[]
}
interface MapFrame {
  topic: keyof StoryCatalog
  year: string
  pins: string[]
  camera: Camera
  unit: string
  source: string
  credit?: string
  formula?: string
  asPercent?: boolean
}
interface Readings {
  rows: [label: string, value: number][]
}
interface Frame extends MapFrame, Readings {
  title: string
  prompt: string
  insight: string
  options?: [string, string]
}
interface StoryDeps {
  coreApi: {
    $(selector: '#storyShare'): HTMLInputElement
    $(selector: string): HTMLElement
    esc(text: string): string
    readonly places: readonly Place[]
    readonly byID: ReadonlyMap<string, Place>
    fixed(value: number, digits: number): string
    percent(value: number, digits: number): string
    m: Topic
    period: string
    year: number
    passage: Passage | null | undefined
    a: Place | null
    b: Place | null
  }
  globeApi: { invalidate(): void; moveGlobe(...camera: Camera): void }
  readerApi: {
    reader: Pick<HTMLElement, 'querySelectorAll' | 'innerHTML'>
    modal: Pick<HTMLDialogElement, 'close'>
    content: Pick<HTMLElement, 'querySelectorAll'>
    restore(state: { id: string; y: number }): void
  }
  exploreApi: {
    oil(): boolean
    onRoutes(): boolean
    has(place: Place): boolean
    nf(value: number, digits?: number): string
    join(rows: string[]): string
    link(url: string, label: string): string
    eyebrow(label: string): string
    mapKey(): void
    listed: Place[]
  }
  discoverApi: { visit(hash: string, focusId: string): void }
}
interface StoryLate {
  readonly atlasApi: {
    readonly activeStory: ActiveStory | null
    dialog(kind: string, title: string, body: string): void
    state(): AtlasState
    write(push?: boolean, state?: AtlasState): void
    load(state: null): void
  }
  readonly navigationApi: { mapHeading?(fixedDate: boolean): void }
}

export function createStories(
  { catalog, routes }: StoryData,
  { coreApi, globeApi, readerApi, exploreApi, discoverApi }: StoryDeps,
  late: StoryLate,
) {
  const { $, esc, places, byID, fixed, percent } = coreApi
  const { invalidate, moveGlobe } = globeApi
  const { reader, modal, content, restore } = readerApi
  const { oil, onRoutes, has, nf, join, link, eyebrow, mapKey } = exploreApi
  const { visit } = discoverApi
  // The five notebook entries are only bundled in the Community Edition.
  const storyBook: Record<StoryId, [string, string, string]> = {
    nickel: ['Indonesia’s nickel mines', 'Tambang nikel Indonesia', '2024–25'],
    hormuz: ['What if Hormuz closed?', 'Jika Selat Hormuz ditutup?', '2025'],
    china: ['The rise of manufacturing in China', 'Pertumbuhan manufaktur Tiongkok', '2016–25'],
    income: [
      'High income without crude output?',
      'Penghasilan tinggi tanpa produksi minyak?',
      '2025',
    ],
    population: ['Where is population shifting?', 'Pergeseran penduduk dunia', '2016–25'],
  }
  function storyEntry() {
    return `<button id="stories" class="sug" aria-haspopup="dialog">${say('Globe stories', 'Cerita di globe')} · 5 <b>→</b></button>`
  }
  function showStories() {
    late.atlasApi.dialog(
      'stories',
      say('Globe stories', 'Cerita di globe'),
      join(
        Object.entries(storyBook).map(
          ([id, [en, idn, dates]], i) =>
            `<button class="keyrow" data-story="${id}"><span>${say(en, idn)}<small>0${i + 1} · ${dates}</small></span><b>→</b></button>`,
        ),
      ),
    )
    for (const el of content.querySelectorAll<HTMLButtonElement>('[data-story]'))
      el.onclick = () => {
        modal.close()
        late.atlasApi.write(false, {
          ...late.atlasApi.state(),
          id: late.atlasApi.activeStory ? 'storyList' : 'stories',
        })
        history.pushState(null, '', '#story=' + el.dataset.story)
        late.atlasApi.load(null)
        late.atlasApi.write()
      }
  }
  function isStory(id: string): id is StoryId {
    return Object.hasOwn(storyBook, id)
  }
  function parseStory(hash: string, choice?: unknown): ActiveStory | null {
    const match = /^#story=([a-z]+)(?:&step=([123]))?$/.exec(hash)
    if (!match || !isStory(match[1])) return null
    return {
      hash,
      id: match[1],
      step: match[2] === '3' ? 3 : match[2] === '2' ? 2 : 1,
      choice: choice === 1 ? 1 : 0,
    }
  }
  function locateStory() {
    const camera = late.atlasApi.activeStory?.camera
    if (camera) moveGlobe(...camera)
  }

  // Each chapter supplies a topic, observation date, camera and labeled comparison.
  // A white pin is the first place; a gold pin is the second. Bars share a zero baseline.
  function nickelStory(step: Step, choice: Choice): Frame {
    const tonnes = say('tonnes', 'ton'),
      mine = catalog.nickel.rows,
      reserves = catalog['nickel-reserves'].rows,
      output = mine.Indonesia[2025],
      total = catalog.nickel.world[2025],
      other = choice ? 'Australia' : 'Philippines'
    const frame: MapFrame = {
      topic: 'nickel',
      year: '2025',
      pins: ['IDN'],
      camera: [118, -3, 2.65],
      source: link(catalog.nickel.url, 'USGS · Mineral Commodity Summaries 2026'),
      unit: tonnes,
    }
    if (step === 1)
      return {
        ...frame,
        title: say('Two out of every three tonnes', 'Dua dari setiap tiga ton'),
        prompt: say(
          'Compare Indonesia’s estimated mine output with the rounded world total for 2025.',
          'Bandingkan estimasi produksi tambang Indonesia dengan total dunia yang dibulatkan untuk 2025.',
        ),
        rows: [
          ['Indonesia', output],
          [say('World', 'Dunia'), total],
        ],
        insight: say(
          `About ${percent((100 * output) / total, 1)} of the nickel mined worldwide came from Indonesia. The weight counts nickel in the ore, not the whole rock.`,
          `Sekitar ${percent((100 * output) / total, 1)} dari nikel yang ditambang di dunia berasal dari Indonesia. Berat ini hanya menghitung kandungan nikel dalam bijih.`,
        ),
      }
    if (step === 2)
      return {
        ...frame,
        pins: [choice ? 'AUS' : 'PHL'],
        camera: choice ? [134, -25, 2.3] : [122, 12, 3.8],
        title: say('Which way did output move?', 'Produksi naik atau turun?'),
        prompt: say(
          `Indonesia’s estimated output rose from ${nf(mine.Indonesia[2024])} tonnes in 2024 to ${nf(output)} in 2025. Did another producer follow?`,
          `Produksi Indonesia naik dari ${nf(mine.Indonesia[2024])} ton pada 2024 menjadi sekitar ${nf(output)} pada 2025. Bagaimana dengan produsen lain?`,
        ),
        options: [say('Philippines', 'Filipina'), 'Australia'],
        rows: [
          ['2024', mine[other][2024]],
          [say('2025 estimate', 'Estimasi 2025'), mine[other][2025]],
        ],
        insight: say(
          `The ${choice ? 'Australian' : 'Philippine'} estimate is ${nf(mine[other][2024] - mine[other][2025])} tonnes below 2024. A rising world total can mask local declines.`,
          `Estimasi produksi ${choice ? 'Australia' : 'Filipina'} turun ${nf(mine[other][2024] - mine[other][2025])} ton dari 2024. Kenaikan total dunia bisa menyamarkan penurunan di suatu negara.`,
        ),
      }
    return {
      ...frame,
      topic: 'nickel-reserves',
      pins: ['PHL', 'AUS'],
      camera: [128, -6, 1.9],
      title: say('Now switch to reserves', 'Sekarang lihat cadangan'),
      prompt: say(
        'Estimated 2025 mine output was higher in the Philippines than in Australia. Does the same order hold for reserves?',
        'Pada 2025 Filipina diperkirakan menambang lebih banyak nikel daripada Australia. Lihat urutannya untuk cadangan.',
      ),
      rows: [
        [say('Philippines', 'Filipina'), reserves.Philippines[2025]],
        ['Australia', reserves.Australia[2025]],
        ['Indonesia', reserves.Indonesia[2025]],
      ],
      insight: say(
        'A reserve is a stock, not a year of production. The 2025 label marks a reporting cycle; survey dates and criteria can differ.',
        'Cadangan adalah persediaan, bukan hasil produksi setahun. Tahun 2025 menandai siklus pelaporan. Tanggal survei dan kriteria bisa berbeda.',
      ),
    }
  }
  function hormuzStory(step: Step, choice: Choice): Frame {
    const daily = 20.9,
      days = step === 1 ? 1 : 7,
      bypass = step === 1 ? 0 : choice * 10,
      planned = daily * days,
      waiting = planned * (1 - bypass / 100),
      million = say('million barrels', 'juta barel')
    const frame: MapFrame & Readings = {
      topic: 'routes',
      year: '2026',
      pins: [],
      camera: [56.45, 26.55, 5.8],
      unit: million,
      source: link(
        catalog.routes.url,
        say('EIA · Table 3 · Vortexa tanker data', 'EIA · Tabel 3 · Data kapal tanker Vortexa'),
      ),
      rows: [
        [say('7 days', '7 hari'), planned],
        [say('Not rerouted', 'Tidak dialihkan'), waiting],
      ],
      formula: `${nf(daily)} × ${days} × ${100 - bypass}% = ${nf(waiting)} ${million}`,
    }
    if (step === 1)
      return {
        ...frame,
        formula: '',
        title: say('Follow the white line', 'Ikuti garis putih'),
        prompt: say(
          'Between Iran and Oman, this strait connects the Persian Gulf with the Gulf of Oman. The line shows the passage, not a ship track.',
          'Di antara Iran dan Oman, selat ini menghubungkan Teluk Persia dengan Teluk Oman. Garis ini menunjukkan letak selat, bukan lintasan kapal.',
        ),
        rows: [[say('Daily average', 'Rata-rata per hari'), daily]],
        insight: say(
          'This is oil passing through in January–June 2025. It is not oil produced along these shores, or a live traffic report.',
          'Ini volume minyak yang melintas pada Januari–Juni 2025, bukan produksi wilayah pesisir atau laporan lalu lintas terkini.',
        ),
      }
    if (step === 2)
      return {
        ...frame,
        camera: choice ? [49, 25, 2.35] : [55, 26, 4.2],
        title: say('Close the strait for a week', 'Tutup selat selama sepekan'),
        prompt: say(
          'Use the January–June 2025 average. What share could go another way? Choose an assumption, not a capacity estimate.',
          'Gunakan rata-rata Januari–Juni 2025. Berapa bagian yang bisa lewat jalur lain? Pilih asumsi, bukan perkiraan kapasitas.',
        ),
        options: [say('None', 'Tidak ada'), say('Reroute 10%', 'Alihkan 10%')],
        insight: say(
          'The remainder would have to wait or find another route. The wider view shows the Gulf, not a proposed detour.',
          'Sisanya harus menunggu atau mencari jalur lain. Tampilan yang lebih luas menunjukkan kawasan teluk, bukan usulan jalur alternatif.',
        ),
      }
    return {
      ...frame,
      camera: [50, 24, 1.45],
      title: say('Delayed is not destroyed', 'Tertunda bukan berarti hilang'),
      prompt: say(
        `Your scenario reroutes ${bypass}% of one week’s traffic at the January–June 2025 rate. No new supply is assumed.`,
        `Skenario Anda mengalihkan ${bypass}% dari arus sepekan pada laju Januari–Juni 2025. Tidak ada asumsi pasokan baru.`,
      ),
      insight: say(
        'Pipelines have limits. Stocks could cover some deliveries. This is not a forecast of lost production, shortages or prices.',
        'Kapasitas pipa terbatas. Stok bisa memenuhi sebagian pengiriman. Ini bukan ramalan penurunan produksi, kelangkaan, atau harga.',
      ),
    }
  }
  function chinaStory(step: Step, choice: Choice): Frame {
    // The World Bank: World Development Indicators, NV.IND.MANF.CD (see docs/stories.md).
    const industry = { 2016: 3153128508922.75, 2025: 4822731276479.18 },
      gdp = catalog.gdp.rows.China,
      y = step === 1 || (step === 2 && !choice) ? '2016' : '2025',
      trillion = say('trillion current US$', 'triliun dolar AS berjalan'),
      label = say('Manufacturing', 'Manufaktur'),
      frame: MapFrame = {
        topic: 'gdp',
        year: y,
        pins: ['CHN'],
        camera: [104, 35, 2.1],
        unit: trillion,
        source:
          link(
            'https://api.worldbank.org/v2/country/CHN/indicator/NV.IND.MANF.CD?format=json&per_page=100',
            'World Bank · WDI · NV.IND.MANF.CD',
          ) +
          ' · ' +
          link(catalog.gdp.url, 'WDI · ' + catalog.gdp.code),
        credit: say(
          'The World Bank: World Development Indicators. National statistical offices, central banks and World Bank staff estimates. Selected and calculated by Worlens.',
          'Bank Dunia: World Development Indicators. Badan statistik nasional, bank sentral dan estimasi staf Bank Dunia. Dipilih dan dihitung oleh Worlens.',
        ),
      }
    if (step === 1)
      return {
        ...frame,
        title: say('What did factories add?', 'Berapa nilai tambah pabrik?'),
        prompt: say(
          'Subtract the goods and services a factory uses from the value of its output. Across China’s manufacturers, that value added grew in current dollars.',
          'Kurangi nilai hasil produksi pabrik dengan nilai barang dan jasa yang dipakai dalam produksi. Dalam dolar berjalan, nilai tambah manufaktur Tiongkok meningkat.',
        ),
        rows: [
          ['2016', industry[2016] / 1e12],
          ['2025', industry[2025] / 1e12],
        ],
        insight: say(
          'The globe shows the whole economy (GDP). Did manufacturing also grow as a share of it?',
          'Globe menunjukkan seluruh ekonomi (PDB). Apakah pangsa manufaktur dalam PDB juga meningkat?',
        ),
      }
    if (step === 2)
      return {
        ...frame,
        camera: choice ? [110, 29, 1.7] : [108, 32, 2.75],
        title: say('How much of GDP?', 'Bandingkan dengan PDB'),
        prompt: say(
          'Switch years to compare manufacturing value added with China’s total GDP, shown on the globe.',
          'Ganti tahun untuk membandingkan nilai tambah manufaktur dengan total PDB Tiongkok pada globe.',
        ),
        options: ['2016', '2025'],
        rows: [
          [label, industry[y] / 1e12],
          [say('GDP', 'PDB'), gdp[y] / 1e12],
        ],
        insight: `${y} · ${percent((100 * industry[y]) / gdp[y], 1)} ${say('of China’s GDP came from manufacturing.', 'PDB Tiongkok berasal dari manufaktur.')}`,
      }
    return {
      ...frame,
      camera: [112, 30, 1.2],
      unit: say('increase', 'kenaikan'),
      title: say('More dollars, a smaller share', 'Nilainya naik, pangsanya turun'),
      prompt: say(
        'Compare the percentage increases from 2016 to 2025. GDP grew faster in current dollars, so manufacturing’s share fell.',
        'Bandingkan persentase kenaikan dari 2016 hingga 2025. PDB dalam dolar berjalan tumbuh lebih cepat sehingga pangsa manufaktur turun.',
      ),
      rows: [
        [label, 100 * (industry[2025] / industry[2016] - 1)],
        [say('GDP', 'PDB'), 100 * (gdp[2025] / gdp[2016] - 1)],
      ],
      asPercent: true,
      insight: say(
        'Prices and exchange rates can change these amounts. The figures alone cannot tell us how many more products factories made or what drove the rise.',
        'Harga dan kurs dapat mengubah nilai ini. Angka ini saja tidak menunjukkan tambahan jumlah barang yang dibuat pabrik atau penyebab kenaikannya.',
      ),
    }
  }

  function incomeStory(step: Step, choice: Choice): Frame {
    const norway = say('Norway', 'Norwegia'),
      singapore = say('Singapore', 'Singapura'),
      gdp = catalog['gdp-per-capita'],
      oilRows = catalog.oil.rows,
      places: [string, string] = [norway, singapore],
      selected = choice ? 'SGP' : 'NOR',
      frame: MapFrame & Readings = {
        topic: 'gdp-per-capita',
        year: '2025',
        pins: ['NOR'],
        camera: [12, 63, 3.8],
        unit: say('current US$ per person', 'dolar AS berjalan per orang'),
        source:
          link(
            'https://datahelpdesk.worldbank.org/knowledgebase/articles/906519-world-bank-country-and-lending-groups',
            say('World Bank · FY2027 groups', 'Bank Dunia · Kelompok TA 2027'),
          ) +
          ' · ' +
          link(gdp.url, 'WDI · ' + gdp.code) +
          ' · ' +
          link(catalog.oil.url, 'EIA · International Energy Statistics'),
        rows: [
          [norway, Math.round(gdp.rows.Norway[2025])],
          [singapore, Math.round(gdp.rows.Singapore[2025])],
        ],
      }
    if (step === 1)
      return {
        ...frame,
        title: say('Two high-income economies', 'Dua ekonomi berpenghasilan tinggi'),
        prompt: say(
          'The World Bank places Norway and Singapore in its high-income group for fiscal 2027 using national income per person.',
          'Bank Dunia menggolongkan Norwegia dan Singapura sebagai ekonomi berpenghasilan tinggi untuk tahun fiskal 2027 berdasarkan pendapatan nasional per orang.',
        ),
        insight: say(
          'The globe shows a different measure: 2025 GDP per person. It describes domestic output, not household pay or the classification rule.',
          'Globe menunjukkan ukuran lain: PDB per orang pada 2025. Ini mengukur produksi domestik, bukan gaji rumah tangga atau dasar klasifikasi tadi.',
        ),
      }
    if (step === 2)
      return {
        ...frame,
        topic: 'oil',
        pins: [selected],
        camera: choice ? [103.8, 1.35, 6] : [8, 62, 2.4],
        title: say('Look for domestic oil', 'Cari produksi minyak dalam negeri'),
        prompt: say(
          'Pick an economy. The map now shows average daily crude oil production including lease condensate in 2025.',
          'Pilih satu ekonomi. Peta kini menunjukkan rata-rata produksi harian minyak mentah termasuk kondensat lapangan pada 2025.',
        ),
        options: places,
        rows: [[places[choice], Math.round(1000 * oilRows[choice ? 'Singapore' : 'Norway'][2025])]],
        unit: say('barrels per day', 'barel per hari'),
        insight: choice
          ? say(
              'Singapore reports zero. That is different from missing data and says nothing about oil imports or refining.',
              'Singapura melaporkan nol. Ini berbeda dari data yang tidak tersedia dan tidak menjelaskan impor atau pengilangan minyak.',
            )
          : say(
              'Norway reports substantial production. Would you expect the same in Singapore?',
              'Produksi Norwegia besar. Apakah Anda menduga hasilnya serupa di Singapura?',
            ),
      }
    return {
      ...frame,
      pins: ['SGP'],
      camera: [103.8, 1.35, 2.85],
      title: say('One resource is not a rule', 'Satu sumber daya bukan patokan'),
      prompt: say(
        'Singapore was in the high-income group despite reporting no crude production in 2025. Norway produced crude and was in the same group.',
        'Singapura masuk kelompok berpenghasilan tinggi meski melaporkan produksi minyak mentah nol pada 2025. Norwegia memproduksi minyak dan masuk kelompok yang sama.',
      ),
      insight: say(
        'These two cases show different oil profiles, not the effect of oil on income. Crude output does not measure all natural wealth.',
        'Kedua contoh ini menunjukkan perbedaan produksi minyak, bukan pengaruh minyak terhadap pendapatan. Produksi minyak mentah tidak mengukur seluruh kekayaan alam.',
      ),
    }
  }
  function populationStory(step: Step, choice: Choice): Frame {
    const pop = catalog.population,
      india = pop.rows.India,
      china = pop.rows.China,
      options: [string, string] = ['2020', '2021'],
      y = step === 1 ? '2016' : step === 2 ? options[choice] : '2025',
      frame: MapFrame & Readings = {
        topic: 'population',
        year: y,
        pins: ['IND', 'CHN'],
        camera: [94, 32, 1.65],
        source: link(pop.url, 'World Bank · WDI · ' + pop.code),
        unit: say('people', 'orang'),
        rows: [
          ['India', india[y]],
          [say('China', 'Tiongkok'), china[y]],
        ],
      }
    if (step === 1)
      return {
        ...frame,
        title: say('Start with two neighbours', 'Mulai dari dua negara tetangga'),
        prompt: say(
          'India is marked in white and China in gold. Compare their estimated midyear populations in 2016.',
          'India ditandai putih dan Tiongkok kuning emas. Bandingkan estimasi jumlah penduduk keduanya pada pertengahan 2016.',
        ),
        insight: say(
          'China had more residents. Step forward to find the first year the order reverses in this series.',
          'Penduduk Tiongkok lebih banyak. Lanjutkan untuk mencari tahun pertama urutan ini berbalik dalam seri ini.',
        ),
      }
    if (step === 2)
      return {
        ...frame,
        camera: choice ? [84, 25, 2] : [102, 35, 2],
        title: say('Catch the crossover', 'Kapan urutannya berbalik?'),
        options,
        prompt: say(
          'Switch between consecutive midyear estimates. Which country is ahead?',
          'Ganti tahun untuk melihat dua estimasi pertengahan tahun yang berurutan. Negara mana yang penduduknya lebih banyak?',
        ),
        insight: `${india[y] > china[y] ? 'India' : say('China', 'Tiongkok')} ${say('leads by', 'lebih banyak')} ${nf(Math.abs(india[y] - china[y]))} ${say('people. Annual estimates cannot pinpoint the day.', 'orang. Estimasi tahunan tidak menunjukkan tanggal persisnya.')}`,
      }
    const share = (year: number) => (100 * india[year]) / pop.world[year]
    return {
      ...frame,
      camera: [79, 22, 1.1],
      pins: ['IND'],
      unit: say('of world population', 'dari penduduk dunia'),
      asPercent: true,
      title: say('More people, almost the same share', 'Jumlah naik, pangsa hampir tetap'),
      prompt: say(
        `India had ${nf(india[2025])} residents in 2025, ahead of China. Now divide India’s population by the world total for each year.`,
        `Penduduk India mencapai ${nf(india[2025])} orang pada 2025, melampaui Tiongkok. Sekarang bagi jumlah penduduk India dengan total dunia setiap tahun.`,
      ),
      rows: [
        ['2016', share(2016)],
        ['2025', share(2025)],
      ],
      insight: say(
        `The world grew too, from ${fixed(pop.world[2016] / 1e9, 2)} to ${fixed(pop.world[2025] / 1e9, 2)} billion. India overtook China even as its share of humanity edged down.`,
        `Penduduk dunia juga bertambah, dari ${fixed(pop.world[2016] / 1e9, 2)} menjadi ${fixed(pop.world[2025] / 1e9, 2)} miliar. India melampaui Tiongkok meski pangsanya terhadap penduduk dunia sedikit turun.`,
      ),
    }
  }

  function storyBars(frame: Frame, id: StoryId) {
    const max = Math.max(1, ...frame.rows.map(([, v]) => v))
    return join(
      frame.rows.map(([label, value]) => {
        const number = frame.asPercent ? percent(value, id === 'population' ? 2 : 0) : nf(value, 2)
        return `<div class="storyReading"><span>${esc(label)}</span><strong>${number} <small>${esc(frame.unit)}</small></strong><div class="bar" aria-hidden="true"><i style="width:${(100 * value) / max}%"></i></div></div>`
      }),
    )
  }
  function storyMap(frame: Frame, story: ActiveStory) {
    // Use the reader's projection, thematic layer, hover, keyboard and route overlay.
    document.body.classList.remove('detail', 'profile')
    coreApi.m = catalog[frame.topic]
    coreApi.period = frame.year
    if (oil()) coreApi.year = coreApi.m.years.indexOf(coreApi.period)
    coreApi.passage = onRoutes() ? routes.find((r) => r.id === 'hormuz') : null
    coreApi.a = byID.get(frame.pins[0]) || null
    coreApi.b = byID.get(frame.pins[1]) || null
    exploreApi.listed = places.filter((p) => has(p))
    story.camera = frame.camera
    $('.left .kicker').textContent = say('On the globe', 'Pada globe')
    if (!late.navigationApi.mapHeading) throw Error('Story navigation unavailable')
    late.navigationApi.mapHeading(true)
    $('#years').replaceChildren()
    $('#stats').replaceChildren()
    $('.left .note').textContent = onRoutes()
      ? say('EIA · March 2026 · Schematic', 'EIA · Maret 2026 · Skema')
      : coreApi.m.source
    mapKey()
    invalidate()
  }
  function storyTurn(step: number, choice: Choice, focusId?: string) {
    const story = late.atlasApi.activeStory
    if (!story || (step !== 1 && step !== 2 && step !== 3)) return
    story.step = step
    story.choice = choice
    story.hash = '#story=' + story.id + (step === 1 ? '' : '&step=' + step)
    drawStory(!!focusId)
    locateStory()
    if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true })
    else restore({ id: 'reader', y: 0 })
    late.atlasApi.write()
  }
  function storyShare(id: StoryId) {
    const offline = location.protocol === 'file:',
      start = '#story=' + id,
      url = offline
        ? start
        : location.origin + location.pathname + '?lang=' + document.documentElement.lang + start,
      label = say('Share from the beginning', 'Bagikan dari awal')
    return `<details id="storyLink"><summary>${label}</summary><input id="storyShare" readonly aria-label="${label}" value="${esc(url)}"><small>${offline ? say('Copy the fragment after the atlas filename in the address bar.', 'Salin fragmen ini setelah nama berkas atlas di bilah alamat.') : say('Select and copy the link.', 'Pilih dan salin tautan ini.')}</small></details>`
  }
  function drawStory(updateChoice = false) {
    const story = late.atlasApi.activeStory
    if (!story) return
    const { id, step, choice } = story,
      [en, idn, dates] = storyBook[id],
      frame = {
        nickel: nickelStory,
        hormuz: hormuzStory,
        china: chinaStory,
        income: incomeStory,
        population: populationStory,
      }[id](step, choice),
      progress = say('Step', 'Langkah') + ` ${step} / 3`,
      options = frame.options
        ? `<div class="btns">${join(frame.options.map((label, i) => `<button id="storyChoice${i}" data-story-choice="${i}" aria-controls="storyResult" class="pill" aria-pressed="${i === choice}">${esc(label)}</button>`))}</div>`
        : '',
      next = step === 3 ? say('More stories', 'Cerita lain') : say('Next', 'Lanjut')
    const result = `${storyBars(frame, id)}${frame.formula ? `<small>${esc(frame.formula)}</small>` : ''}<p>${esc(frame.insight)}</p>`
    storyMap(frame, story)
    if (updateChoice) {
      for (const el of reader.querySelectorAll<HTMLButtonElement>('[data-story-choice]'))
        el.setAttribute('aria-pressed', String(Number(el.dataset.storyChoice) === choice))
      $('#storyResult').innerHTML = result
      return
    }
    reader.innerHTML = `<article id="storyPanel" lang="${document.documentElement.lang}">
    <div class="split"><button id="storyList" class="plain" aria-haspopup="dialog">☰ ${say('Stories', 'Cerita')}</button><span>${progress}</span><button id="storyExit" class="plain">${say('Exit', 'Keluar')} ×</button></div>
    <progress max="3" value="${step}" aria-label="${progress}"></progress>
    ${eyebrow(say(en, idn) + ' · ' + dates)}
    <h2>${esc(frame.title)}</h2><p>${esc(frame.prompt)}</p>
    ${options}
    <div id="storyResult" role="status" aria-atomic="true">${result}</div>
    <nav class="split"><button class="pill" id="storyBack" ${step === 1 ? 'disabled' : ''}>← ${say('Back', 'Kembali')}</button><button class="solid" id="storyNext">${next} →</button></nav>
    <small>${say('Sources', 'Sumber')}: ${frame.source}</small>
    ${frame.credit ? `<details><summary>${say('Data credits', 'Kredit data')}</summary><small>${esc(frame.credit)} ${link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')} · ${link(catalog.gdp.terms, say('World Bank dataset terms', 'Ketentuan data Bank Dunia'))}</small></details>` : ''}
    ${storyShare(id)}
  </article>`
    const share = $('#storyShare')
    share.onclick = () => share.select()
    $('#storyList').onclick = showStories
    $('#storyExit').onclick = () => visit('#home', 'storyExit')
    $('#storyBack').onclick = () => storyTurn(step - 1, story.choice)
    $('#storyNext').onclick = step === 3 ? showStories : () => storyTurn(step + 1, story.choice)
    for (const el of reader.querySelectorAll<HTMLButtonElement>('[data-story-choice]'))
      el.onclick = () => storyTurn(step, el.dataset.storyChoice === '1' ? 1 : 0, el.id)
  }

  return { storyBook, storyEntry, showStories, parseStory, locateStory, drawStory }
}
