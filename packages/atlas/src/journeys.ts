import type { OilCore, OilReader, Place } from './reader-types.ts'
import type { GeoPermissibleObjects } from 'd3-geo'
import {
  numericReading,
  type createFacts,
  type ReadingCatalog,
  type ReadingCore,
  type ReadingTools,
} from './facts.ts'
import { say, localNumber, isIndonesian } from './locale.ts'

type MappedPlace = Place & { readonly f: GeoPermissibleObjects }
interface JourneyData {
  readonly d3: Pick<typeof import('d3-geo'), 'geoCentroid' | 'geoOrthographic' | 'geoPath'>
  readonly catalog: ReadingCatalog
  readonly routes: readonly { id: string; title: string; coasts: readonly string[] }[]
  readonly sources: readonly (string | null)[]
  readonly sample: boolean
}
interface JourneyDeps {
  coreApi: Omit<ReadingCore, 'a' | 'places'> &
    Pick<OilCore, 'name'> & {
      readonly a: MappedPlace | null
      readonly places: readonly MappedPlace[]
      $(
        selector: '#loss' | '#cover' | '#distance' | '#speed' | '#populationChange',
      ): HTMLInputElement
      $(selector: '#gapResult' | '#detour' | '#newRatio'): HTMLElement
      $(selector: '#cardArt'): HTMLCanvasElement
      $(selector: '#downloadCard'): HTMLAnchorElement
    }
  readerApi: Pick<OilReader, 'pretty'>
  exploreApi: Pick<ReadingTools, 'num' | 'has' | 'shares' | 'link' | 'eyebrow'> & { oil(): boolean }
  factsApi: Pick<ReturnType<typeof createFacts>, 'prior'>
}
interface JourneyCallbacks {
  readonly atlasApi: { dialog(mode: 'info', title: string, html: string): void }
  readonly languageApi: { idLabel(text: string): string }
}

export function createJourneys(
  { d3, catalog, routes, sources, sample }: JourneyData,
  { coreApi, readerApi, exploreApi, factsApi }: JourneyDeps,
  late: JourneyCallbacks,
) {
  const { $, esc, places, name } = coreApi
  const { pretty } = readerApi
  const { oil, has, shares, link, eyebrow } = exploreApi
  const num = numericReading(exploreApi.num)
  const { prior } = factsApi
  function isNickelEstimate() {
    return (
      coreApi.m.id === 'nickel' &&
      (coreApi.period === '2025' || (coreApi.period === '2024' && coreApi.a?.id === 'CHN'))
    )
  }
  const products = ['nickel', 'coal', 'oil'] as const
  const scaleTopics = [...products, 'population', 'gdp'] as const
  function scaleTopic(id: string): id is (typeof scaleTopics)[number] {
    return scaleTopics.some((topic) => topic === id)
  }
  function humanUnit() {
    return oil()
      ? say('barrels/day', 'barel/hari')
      : coreApi.m.id === 'population'
        ? say('people', 'orang')
        : coreApi.m.id === 'gdp'
          ? 'USD'
          : say('tonnes', 'ton')
  }
  const inUnits = (v: number) => (['oil', 'coal'].includes(coreApi.m.id) ? v * 1000 : v)
  function scaleStory() {
    if (
      !sample ||
      !coreApi.a ||
      coreApi.profile ||
      coreApi.b ||
      !(num(coreApi.a) > 0) ||
      !shares() ||
      num(coreApi.a) > num(null) ||
      !scaleTopic(coreApi.m.id)
    )
      return ''
    const value = inUnits(num(coreApi.a)),
      total = inUnits(num(null)),
      part = value / total,
      n = localNumber,
      label = pretty(coreApi.a),
      previous = num(coreApi.a, String(Number(coreApi.period) - 1)),
      change = previous > 0 ? (100 * (num(coreApi.a) - previous)) / previous : null
    const meaning = {
      nickel: say('nickel mined worldwide', 'nikel yang ditambang di dunia'),
      coal: say('global coal output', 'produksi batu bara dunia'),
      oil: say(
        'global crude oil output, including lease condensate',
        'produksi minyak mentah dunia, termasuk kondensat',
      ),
      population: say('the world’s population', 'penduduk dunia'),
      gdp: say('world GDP in current US dollars', 'PDB dunia dalam dolar AS berlaku'),
    }[coreApi.m.id]
    const share = n(part * 100, coreApi.m.id === 'nickel' ? 1 : 2) + '%'
    const population = coreApi.m.id === 'population'
    const oneIn = n(Math.round(total / value), 0)
    const headline = population
      ? say(
          `About 1 in every ${oneIn} people worldwide lived in ${label}.`,
          `Sekitar 1 dari ${oneIn} penduduk dunia tinggal di ${label}.`,
        )
      : coreApi.m.id === 'nickel' && Math.abs(part - 2 / 3) < 0.002
        ? say(
            `About two out of every three tonnes of nickel mined worldwide came from ${label}.`,
            `Sekitar dua dari setiap tiga ton nikel yang ditambang di dunia berasal dari ${label}.`,
          )
        : say(
            `In ${coreApi.period}, ${label} accounted for ${share} of ${meaning}.`,
            `Pada ${coreApi.period}, ${label} menyumbang ${share} dari ${meaning}.`,
          )
    // A share can fall even as the local value rises. Name the quantity
    // behind the year-on-year change explicitly.
    const metric = esc(say(coreApi.m.title, late.languageApi.idLabel(coreApi.m.title)))
    const previousYear = Number(coreApi.period) - 1
    const delta =
      change === null
        ? ''
        : change === 0
          ? say(
              `${metric} was unchanged from ${previousYear}.`,
              `${metric} tidak berubah dari ${previousYear}.`,
            )
          : say(
              `${metric} ${change > 0 ? 'rose' : 'fell'} ${n(Math.abs(change))}% from ${previousYear}.`,
              `${metric} ${change > 0 ? 'naik' : 'turun'} ${n(Math.abs(change))}% dari ${previousYear}.`,
            )
    const note =
      coreApi.a.id === 'IDN' &&
      coreApi.m.id === 'nickel' &&
      ['2024', '2025'].includes(coreApi.period)
        ? `<p>${say('USGS links the 2024 rise to demand from new and existing processing plants. This does not explain the size of the 2025 increase.', 'Menurut USGS, permintaan pabrik pengolahan baru dan lama mendorong kenaikan pada 2024. Ini tidak menjelaskan besarnya kenaikan pada 2025.')} ${link('https://pubs.usgs.gov/myb/vol3/2024/myb3-2024-indonesia.pdf', 'USGS · 2024 Minerals Yearbook · Indonesia')}</p>`
        : ''
    const caption =
      coreApi.m.id === 'nickel'
        ? `${coreApi.period} · ${n(value, 0)} ${humanUnit()}${isNickelEstimate() ? say(' (estimate)', ' (estimasi)') : ''}. ${delta}`
        : delta
    return `<section id="takeaway"><h3>${headline}</h3><span>${caption}</span><details><summary>${say('How we know', 'Cara menghitung')}</summary><p>${n(value, 3)} ÷ ${n(total, 3)} ${humanUnit()} ≈ ${share} · ${coreApi.period}</p>${change !== null ? `<p>(${n(value, 3)} ÷ ${n(inUnits(previous), 3)} − 1) × 100 ≈ ${n(change)}% · ${Number(coreApi.period) - 1} → ${coreApi.period}</p>` : ''}${link(coreApi.m.url, coreApi.m.source)}${note}${supplyPath()}</details>${products.some((id) => id === coreApi.m.id) ? `<button id="model" class="pill">${say('What if output fell?', 'Jika produksi turun?')} →</button>` : pairValues() ? `<button id="perPerson" class="pill">${say('Change the population', 'Ubah jumlah penduduk')} →</button>` : ''}${oil() && coreApi.a.id === 'IDN' ? `<button id="passages" class="plain">${say('Compare sea routes', 'Bandingkan jalur laut')} →</button>` : ''}<button id="factCard" class="plain">${say('Make a fact card', 'Buat kartu fakta')}</button>${nextStop()}</section>`
  }
  function supplyModel() {
    if (!coreApi.a) return
    const n = localNumber,
      value = inUnits(num(coreApi.a)),
      total = inUnits(num(null)),
      rest = total - value
    late.atlasApi.dialog(
      'info',
      say('Could others fill the gap?', 'Bisakah produsen lain menutup kekurangan?'),
      `${eyebrow(say('Scenario · not a forecast', 'Simulasi · bukan prediksi'))}<p>${pretty(coreApi.a)} · ${esc(coreApi.m.title)} · ${coreApi.period}<br>${n(value, 2)} ${humanUnit()}${isNickelEstimate() ? say(' (estimate)', ' (estimasi)') : ''} · ${link(coreApi.m.url, coreApi.m.source)}</p><div class="assumptions"><label>${say('Output cut', 'Penurunan produksi')} (%)<input type="number" id="loss" min="0" max="100" value="20"></label><label>${say('Gap replaced by others', 'Bagian yang diganti produsen lain')} (%)<input id="cover" type="number" min="0" max="100" value="0"></label></div><div id="gapResult" role="status" class="summary"></div><p>${say('We assume no change in demand or inventories. This shows the output needed, not spare capacity, prices or shipments.', 'Permintaan dan persediaan dianggap tetap. Ini menunjukkan kebutuhan produksi, bukan kapasitas cadangan, harga, atau pengiriman.')}</p>`,
    )
    const loss = $('#loss'),
      cover = $('#cover'),
      answer = $('#gapResult')
    function update() {
      const cut = loss.valueAsNumber,
        replaced = cover.valueAsNumber
      if (![cut, replaced].every((v) => Number.isInteger(v) && v >= 0 && v <= 100)) {
        answer.textContent = say(
          'Enter whole percentages from 0 to 100.',
          'Masukkan bilangan bulat dari 0 hingga 100.',
        )
        return
      }
      const gap = (value * cut) / 100,
        left = (gap * (100 - replaced)) / 100
      answer.innerHTML = `<h3>${n(left, 2)} ${humanUnit()} ${say('still missing', 'masih kurang')}</h3><p>${n(value, 2)} × ${cut}% × ${100 - replaced}% ≈ ${n(left, 2)}</p><p>${say('Share of original world output', 'Porsi produksi dunia semula')}: ${n((left / total) * 100, 2)}%</p>${rest > 0 ? `<p>${say('To offset the entire cut, other producers together would need to raise output by', 'Untuk menutup seluruh penurunan, produsen lain secara bersama perlu menaikkan produksi sebesar')} <b>${n((gap / rest) * 100, 2)}%</b>.</p><small>${n(gap, 2)} ÷ (${n(total, 2)} − ${n(value, 2)}) × 100</small>` : ''}`
    }
    loss.oninput = cover.oninput = update
    update()
  }
  function supplyPath() {
    const energyBrief = link(sources[5], 'EIA · Indonesia 2025')
    switch (coreApi.m.id) {
      case 'oil':
        return (
          `<p>${say('Crude oil → refinery → fuels such as diesel. A barrel of crude does not yield a barrel of gasoline.', 'Minyak mentah → kilang → bahan bakar seperti solar. Satu barel minyak mentah tidak menghasilkan satu barel bensin.')} ${link('https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil.php', 'EIA')}</p>` +
          (coreApi.a?.id === 'IDN' && coreApi.period >= '2024'
            ? `<p>${say('EIA points to aging fields and limited exploration as factors in Indonesia’s 2024 decline.', 'Menurut EIA, lapangan tua dan keterbatasan eksplorasi turut memengaruhi penurunan produksi Indonesia pada 2024.')} ${energyBrief}</p>`
            : '')
        )
      case 'coal':
        return (
          `<p>${say('One use: coal → steam → turbine → electricity.', 'Salah satu penggunaan: batu bara → uap → turbin → listrik.')} ${link('https://www.eia.gov/energyexplained/coal/use-of-coal.php', 'EIA')}</p>` +
          (coreApi.a?.id === 'IDN' && coreApi.period >= '2024'
            ? `<p>${say('Power plants were the biggest domestic users of coal in Indonesia in 2024. Domestic use excludes exports.', 'Pembangkit listrik merupakan pengguna batu bara domestik terbesar di Indonesia pada 2024. Penggunaan domestik tidak mencakup ekspor.')} ${energyBrief}</p>`
            : '')
        )
      case 'nickel':
        return `<p>${say('One path: ore → processed nickel → stainless steel. The mine total measures nickel content, not the weight of ore or exported products.', 'Salah satu jalur: bijih → nikel olahan → baja tahan karat. Data tambang mengukur kandungan nikel, bukan berat bijih atau produk ekspor.')}</p>`
      default:
        return `<p>${say('GDP divided by population gives average output per person, not a paycheck. Dollars at current prices reflect both prices and exchange rates.', 'PDB dibagi jumlah penduduk menunjukkan rata-rata produksi per orang, bukan gaji. Nilai dolar pada harga berlaku dipengaruhi harga dan kurs.')} ${link(catalog['gdp-per-capita'].url, 'World Bank')}</p>`
    }
  }
  function nextStop() {
    if (coreApi.a?.id !== 'IDN' || coreApi.period !== '2025') return ''
    const i = [...products, 'population', 'gdp'].indexOf(coreApi.m.id),
      next = ['coal', 'oil', 'population', 'gdp', 'population'][i]
    const question = say(
      [
        'Who uses the coal?',
        'What happens after oil leaves the well?',
        'How many people live here?',
        'What does GDP per person tell us?',
        'Explore Indonesia’s profile',
      ],
      [
        'Siapa pengguna batu bara?',
        'Apa yang terjadi setelah minyak keluar dari sumur?',
        'Berapa jumlah penduduknya?',
        'Apa arti PDB per kapita?',
        'Jelajahi profil Indonesia',
      ],
    )[i]
    return `<button class="sug" id="continueTrip" data-view="#topic=${next}&amp;year=2025&amp;country=IDN${i === 4 ? '&amp;profile=1' : ''}"><small>Indonesia · ${i + 1}/5</small>${question} →</button>`
  }
  function comparePassages() {
    late.atlasApi.dialog(
      'info',
      say('Two ways past Sumatra', 'Dua jalur di sekitar Sumatra'),
      `<p>${say('Malacca connects the Indian Ocean to the Singapore Strait. Some ships could take the Sunda Strait instead. Size and depth limit that option. No particular cargo is assigned to either route.', 'Selat Malaka menghubungkan Samudra Hindia dan Selat Singapura. Sebagian kapal dapat melewati Selat Sunda, tergantung pada ukuran kapal dan kedalaman laut. Ini bukan data perjalanan kargo.')}</p>${routes
        .filter((r) => r.coasts.includes('Indonesia'))
        .map(
          (r) =>
            `<button class="sug" data-view="#topic=routes&amp;country=IDN&amp;route=${r.id}">${esc(r.title)} →</button>`,
        )
        .join('')}<p>${link(catalog.routes.url, catalog.routes.source)}</p>
 <h3>${say('How long would a detour take?', 'Berapa lama waktu tambahan?')}</h3>
 <p>${say('Choose two assumptions. These are examples, not measured route distances or sailing advice. Ignore delays at port.', 'Pilih dua asumsi. Ini hanya contoh, bukan jarak sebenarnya atau petunjuk navigasi. Waktu tunggu di pelabuhan tidak dihitung.')}</p>
 <div class="assumptions"><label>${say('Extra nautical miles', 'Tambahan mil laut')}<input type="number" id="distance" value="300" min="0" max="10000"></label><label>${say('Speed in knots', 'Kecepatan (knot)')}<input type="number" id="speed" value="15" min="1" max="50"></label></div><p role="status" id="detour"></p>`,
    )
    const d = $('#distance'),
      speed = $('#speed'),
      out = $('#detour')
    function update() {
      const miles = d.valueAsNumber,
        knots = speed.valueAsNumber
      out.textContent =
        Number.isInteger(miles) &&
        miles >= 0 &&
        miles <= 10000 &&
        Number.isInteger(knots) &&
        knots >= 1 &&
        knots <= 50
          ? `${localNumber(miles)} ÷ ${knots} ≈ ${localNumber(miles / knots, 2)} ${say('hours extra', 'jam tambahan')}`
          : say(
              'Enter whole numbers: 0–10,000 nautical miles and 1–50 knots.',
              'Masukkan bilangan bulat: 0–10.000 mil laut dan 1–50 knot.',
            )
    }
    d.oninput = speed.oninput = update
    update()
  }
  function pairValues() {
    return ['population', 'gdp'].every((id) => num(coreApi.a, coreApi.period, catalog[id]) > 0)
  }
  function perPersonLab() {
    if (!coreApi.a) return
    const population = num(coreApi.a, coreApi.period, catalog.population),
      gdp = num(coreApi.a, coreApi.period, catalog.gdp),
      n = localNumber
    late.atlasApi.dialog(
      'info',
      say('Same output, more people?', 'Produksi tetap, penduduk bertambah?'),
      `${eyebrow(say('Scenario · not a forecast', 'Simulasi · bukan prediksi'))}<p>${pretty(coreApi.a)} · ${coreApi.period} · USD ${n(gdp, 2)} ÷ ${n(population)} ≈ USD ${n(gdp / population, 2)} ${say('per person', 'per orang')}</p><div class="assumptions"><label>${say('Population change', 'Perubahan penduduk')} (%)<input type="number" id="populationChange" value="5" min="-50" max="100"></label></div><div class="summary" id="newRatio" role="status"></div><p>${say('Keep total GDP constant. Divide by the new population. Output per person does not measure income or show how wealth is shared.', 'PDB total dianggap tetap dan dibagi jumlah penduduk baru. Produksi per orang bukan ukuran pendapatan atau pemerataan kekayaan.')}</p>World Bank · ${link(catalog.population.url, say('Population', 'Penduduk'))} · ${link(catalog.gdp.url, say('GDP', 'PDB'))}`,
    )
    const input = $('#populationChange'),
      out = $('#newRatio')
    function update() {
      const delta = input.valueAsNumber
      if (!Number.isInteger(delta) || delta < -50 || delta > 100) {
        out.textContent = say(
          'Enter a whole number from −50 to 100.',
          'Masukkan bilangan bulat dari −50 sampai 100.',
        )
        return
      }
      const count = population * (1 + delta / 100)
      out.innerHTML = `<h3>USD ${n(gdp / count, 2)} (${n(100 * (population / count - 1), 2)}%)</h3>${n(population)} × ${n(1 + delta / 100, 2)} ≈ ${n(count, 0)}`
    }
    input.oninput = update
    update()
  }
  function factCard() {
    if (!coreApi.a || !scaleTopic(coreApi.m.id)) return
    const value = localNumber(inUnits(num(coreApi.a)), 2) + ' ' + humanUnit(),
      figure = localNumber((100 * num(coreApi.a)) / num(null), 2) + '%',
      title = {
        nickel: say('Mined nickel content', 'Kandungan nikel tambang'),
        oil: say('Crude oil including lease condensate', 'Minyak mentah termasuk kondensat'),
        coal: say('Coal production', 'Produksi batu bara'),
        population: say('Population', 'Penduduk'),
        gdp: say('GDP in current US dollars', 'PDB dalam dolar AS berlaku'),
      }[coreApi.m.id]
    const date = coreApi.period + (isNickelEstimate() ? say(' · estimate', ' · estimasi') : '')
    const source = coreApi.m.code
      ? `World Bank · WDI · ${coreApi.m.code} · CC BY 4.0`
      : coreApi.m.source
    const alt = [
      name(coreApi.a),
      title,
      date,
      value,
      figure,
      say('of world total', 'dari total dunia'),
      source,
    ].join(' · ')
    late.atlasApi.dialog(
      'info',
      say('A fact to share', 'Kartu fakta'),
      `<canvas role="img" width="1200" height="720" id="cardArt" aria-label="${esc(alt)}"></canvas><p>${say('Shows the dated reading only. No scenario, watchlist or personal link.', 'Hanya data sesuai tahun yang tertera. Tanpa simulasi, daftar pantauan, atau tautan pribadi.')}</p><a id="downloadCard" class="solid" download="worlens-${coreApi.m.id}-${coreApi.a.id}-${coreApi.period}.png">${say('Download PNG', 'Unduh PNG')}</a> ${link(coreApi.m.url, coreApi.m.source)}`,
    )
    const canvas = $('#cardArt'),
      g = canvas.getContext('2d')
    if (!g) throw Error('Missing fact card canvas context')
    const text = (
      s: string,
      y: number,
      size: number,
      color = '#183735',
      font = 'Arial',
      max = 1090,
    ) => {
      g.fillStyle = color
      g.font = `${size}px ${font}`
      g.fillText(s, 56, y, max)
    }
    g.fillStyle = '#faf8f2'
    g.fillRect(0, 0, 1200, 720)
    const [x, y] = d3.geoCentroid(coreApi.a.f),
      projection = d3.geoOrthographic().translate([950, 273]).scale(190).rotate([-x, -y]),
      path = d3.geoPath(projection, g)
    const fill = (shape: GeoPermissibleObjects, color: string) => {
      g.beginPath()
      path(shape)
      g.fillStyle = color
      g.fill()
    }
    fill({ type: 'Sphere' }, '#1c414a')
    for (const place of places) fill(place.f, '#9cc7b8')
    fill(coreApi.a.f, '#ffb26a')
    text('Worlens', 82, 52, '#145b4e', 'Georgia')
    text(name(coreApi.a), 204, 78, '#183735', 'Georgia', 665)
    text(title + ' · ' + date, 268, 36, '#4b6964', 'Arial', 660)
    text(value, 355, 58, '#183735', 'Georgia', 660)
    text(figure + say(' of the world total', ' dari total dunia'), 425, 37, '#a34121', 'Arial', 660)
    g.fillStyle = '#d5dfd9'
    g.fillRect(56, 512, 1088, 18)
    g.fillStyle = '#145b4e'
    g.fillRect(56, 512, (1088 * num(coreApi.a)) / num(null), 18)
    text(
      source +
        ' · ' +
        say('World share calculated by Worlens', 'Pangsa dunia dihitung oleh Worlens'),
      605,
      29,
    )
    text(coreApi.m.url, 659, 25, '#4b6964')
    $('#downloadCard').href = canvas.toDataURL('image/png')
  }
  function recentReading() {
    if (
      !sample ||
      !coreApi.a ||
      coreApi.profile ||
      coreApi.b ||
      oil() ||
      coreApi.m.kind ||
      !has(coreApi.a)
    )
      return ''
    const year = prior(coreApi.a).at(-1)
    if (!year) return ''
    const last = num(coreApi.a, year),
      v = num(coreApi.a),
      gap = v - last
    const unit = coreApi.m.unit.includes('%')
      ? say('percentage points', 'poin persentase')
      : esc(isIndonesian() ? late.languageApi.idLabel(coreApi.m.unit) : coreApi.m.unit)
    const verb = gap > 0 ? say('higher', 'lebih tinggi') : say('lower', 'lebih rendah')
    const line =
      gap === 0
        ? say(`No change since ${year}.`, `Tidak berubah sejak ${year}.`)
        : say(
            `In ${coreApi.period}, the reading was ${localNumber(Math.abs(gap), 3)} ${unit} ${verb} than in ${year}.`,
            `Pada ${coreApi.period}, angkanya ${localNumber(Math.abs(gap), 3)} ${unit} ${verb} dibandingkan ${year}.`,
          )
    return `<div id="comparisonNote">${line} ${link(coreApi.m.url, coreApi.m.source.split(' · ')[0])}</div>`
  }

  return {
    products,
    scaleStory,
    supplyModel,
    comparePassages,
    perPersonLab,
    factCard,
    recentReading,
  }
}
