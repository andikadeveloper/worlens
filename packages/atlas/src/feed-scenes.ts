import type { FeedCard } from './feed-catalog.ts'
import { say } from './locale.ts'

export interface FeedScene {
  choices: readonly string[]
  prompt: string
  result: string
  verdict?: string
  gap?: string
  readings?: readonly { text: string; share: number }[]
  label: string
  focus?: string
  play?: boolean
  secret?: boolean
  values?: readonly number[]
  unit?: string
}

function measured(value: number, digits: number, unit: string) {
  const number = value.toLocaleString(say('en-US', 'id-ID'), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
  return number + (unit === '%' ? '' : ' ') + unit
}

const yesNo = /^(?:Yes|No|Ya|Tidak)\. /

export function evidenceQuestion(card: FeedCard, prompt: string) {
  const title = say(...card.title)
  const needsQuestion = yesNo.test(say(...card.insight)) || card.id === 'vietnam-solar'
  return title !== prompt && needsQuestion ? title : undefined
}

export function scene(card: FeedCard, selection: number | undefined): FeedScene {
  const title = say(...card.title)
  const insight = say(...card.insight)
  function show(
    label: string,
    prompt: string,
    choices: readonly string[],
    answer: (i: number) => string | { verdict: string; result: string },
    places: readonly string[] = [],
  ): FeedScene {
    const base = { label, prompt, choices }
    if (selection === undefined || !Number.isInteger(selection) || !choices[selection])
      return { ...base, result: '' }
    const outcome = answer(selection)
    return {
      ...base,
      ...(typeof outcome === 'string' ? { result: outcome } : outcome),
      focus: places[selection],
    }
  }
  function verdict(correct: number, explanation = insight) {
    return (i: number) => {
      const verdict = i === correct ? say('Right.', 'Benar.') : say('Not quite.', 'Belum tepat.')
      return { verdict, result: `${verdict} ${explanation}` }
    }
  }
  function countryVerdict(correct: number) {
    // The catalog may ask a yes/no question. A country guess needs only the
    // evidence after that answer, with the original figures and caveats intact.
    return verdict(correct, insight.replace(yesNo, ''))
  }
  function battle(choices: string[], correct: number, prompt = title) {
    return show(
      say('Country battle', 'Adu negara'),
      prompt,
      choices,
      countryVerdict(correct),
      card.countries,
    )
  }
  function clue(choices: string[], correct: number, prompt: string) {
    return {
      secret: true,
      ...show(
        say('Guess the country', 'Tebak negara'),
        prompt,
        choices,
        countryVerdict(correct),
        choices.map(() => card.countries[0]),
      ),
    }
  }
  function levels(
    start: string,
    endpoints: [number, number],
    unit: string,
    digits: number,
    prompt: string,
    note: string,
    middle?: [year: string, value: number],
  ) {
    const years = middle ? [start, middle[0], card.year] : [start, card.year]
    const values = middle ? [endpoints[0], middle[1], endpoints[1]] : endpoints
    const frame = show(say('Time map', 'Peta waktu'), prompt, years, (i) => {
      const n = measured(values[i], digits, unit)
      const when =
        card.id === 'us-defense' ? say('in fiscal', 'pada tahun anggaran') : say('in', 'pada')
      return `${n} ${when} ${years[i]}. ${note}`
    })
    const max = unit === '%' ? 100 : Math.max(...values)
    const readings =
      frame.result && selection !== undefined
        ? [
            {
              text: `${years[selection]} · ${measured(values[selection], digits, unit)}`,
              share: max > 0 ? Math.max(0, values[selection] / max) : 0,
            },
          ]
        : undefined
    return { ...frame, play: true, values, unit, readings }
  }
  const explainer = say('Map explainer', 'Baca peta')
  function explain(choices: [string, string], first: string, focus = card.countries[0]) {
    return show(explainer, title, choices, (i) => (i === 0 ? first : insight), [
      focus,
      card.countries[0],
    ])
  }
  function quiz(choices: string[], correct: number, prompt = title) {
    return show(say('Quick quiz', 'Kuis singkat'), prompt, choices, verdict(correct))
  }
  function compareReadings(
    places: string[],
    values: [number, number],
    digits: number,
    unit: string,
    prompt: string,
    start?: string,
  ) {
    const compare = start === undefined
    const leader = Number(values[1] > values[0])
    const answer = compare
      ? battle(
          places.map((name) => (name === 'Afrika Selatan' ? 'Afsel' : name)),
          leader,
          prompt,
        )
      : quiz(say(['Higher', 'Lower'], ['Naik', 'Turun']), Number(values[1] < values[0]))
    if (!answer.result) return answer
    const delta = Number((values[1] - values[0]).toFixed(digits))
    const amount = compare ? Math.abs(delta) : delta
    const n = amount.toLocaleString(say('en-US', 'id-ID'), {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      signDisplay: 'always',
    })
    const suffix =
      unit === '%'
        ? say(Math.abs(delta) === 1 ? 'percentage point' : 'percentage points', 'poin persentase')
        : unit
    const label = compare ? places[leader] : `${start} → ${card.year}:`
    const readings = values.map((value, i) => ({
      text: (compare ? '' : `${i ? card.year : start} · `) + measured(value, digits, unit),
      share: value / Math.max(...values),
    }))
    return { ...answer, gap: `${label} ${n} ${suffix}`, readings }
  }
  if (card.field) {
    const { places, values, start, digits, unit, note, prompt } = card.field
    if (card.format === 'compare' || card.format === 'quiz') {
      return compareReadings(
        places.map((names) => say(...names)),
        values,
        digits,
        say(...unit),
        say(...prompt),
        card.format === 'quiz' ? start : undefined,
      )
    }
    return levels(start, values, say(...unit), digits, title, say(...note))
  }
  switch (card.id) {
    case 'chad-ethiopia-asylum':
      return battle(['Chad', say('Ethiopia', 'Etiopia')], 0)
    case 'indonesia-coal-exports':
      return compareReadings(
        ['Indonesia', 'Australia'],
        [523.9, 356],
        1,
        say('million tonnes', 'juta ton'),
        say('Who exported more coal?', 'Siapa yang lebih banyak mengekspor batu bara?'),
      )
    case 'hormuz-week': {
      const days = [1, 3, 7]
      const barrels = (i: number) =>
        measured(days[i] * 20.9, 1, say('million barrels', 'juta barel'))
      const frame = show(
        say('Hormuz · Scenario', 'Hormuz · Skenario'),
        say('What if the strait closed?', 'Jika selat ini ditutup?'),
        say(['1 day', '3 days', '7 days'], ['1 hari', '3 hari', '7 hari']),
        (i) => {
          const amount = barrels(i)
          return say(
            `${amount} of oil to reroute or delay, not lost production. Based on Jan–Jun 2025 average flows.`,
            `${amount} minyak perlu dialihkan atau ditunda, bukan produksi yang hilang. Berdasarkan rata-rata arus Jan–Jun 2025.`,
          )
        },
      )
      if (!frame.result || selection === undefined) return frame
      return { ...frame, readings: [{ text: barrels(selection), share: days[selection] / 7 }] }
    }
    case 'brazil-forest':
      return levels(
        '2016',
        [61.4, 58.5],
        '%',
        1,
        say(
          'How much of Brazil’s land was forest?',
          'Berapa persen daratan Brasil yang tertutup hutan?',
        ),
        say(
          'Includes natural and planted forests. The map highlights Brazil, not forest locations.',
          'Termasuk hutan alam dan hutan tanaman. Peta menandai Brasil, bukan lokasi hutan.',
        ),
      )
    case 'kenya-power':
      return levels(
        '2016',
        [53.1, 77],
        '%',
        1,
        say(
          'What share of Kenya’s population had electricity access?',
          'Berapa persen penduduk Kenya yang memiliki akses listrik?',
        ),
        say(
          'Access to electricity doesn’t tell us how many hours the lights stayed on.',
          'Akses listrik tidak menunjukkan berapa jam lampu menyala.',
        ),
      )
    case 'vietnam-solar':
      return levels(
        '2020',
        [11.2, 33.8],
        'TWh',
        1,
        say(
          'How much solar electricity did Vietnam generate?',
          'Berapa produksi listrik tenaga surya Vietnam?',
        ),
        say(
          'Ember includes estimates. This is electricity generated, not panel capacity.',
          'Data Ember mencakup estimasi. Ini produksi listrik, bukan kapasitas panel.',
        ),
      )
    case 'vietnam-exports':
      return levels(
        '2016',
        [74.1, 98.2],
        '%',
        1,
        title,
        say(
          'Exports of goods and services as a share of GDP, not the share of output sent abroad.',
          'Nilai ekspor barang dan jasa dibandingkan dengan PDB, bukan porsi produksi yang dikirim ke luar negeri.',
        ),
      )
    case 'china-gdp':
      return levels(
        '2016',
        [11.46, 19.5],
        say('trillion USD', 'triliun USD'),
        2,
        say('How big was China’s economy?', 'Seberapa besar ekonomi Tiongkok?'),
        say(
          'GDP in current dollars covers the whole economy, not just factories.',
          'PDB dalam dolar atas dasar harga berlaku mencakup seluruh ekonomi, bukan hanya pabrik.',
        ),
      )
    case 'us-defense':
      return levels(
        '2016',
        [565.4, 868.4],
        say('billion USD', 'miliar USD'),
        1,
        title,
        say(
          'Defense Department military outlays in current dollars are only part of US defense spending.',
          'Realisasi belanja militer Departemen Pertahanan atas dasar harga berlaku hanya sebagian dari belanja pertahanan AS.',
        ),
      )
    case 'venezuela-liquids':
      return levels(
        '2016',
        [2.33, 1.01],
        say('million barrels/day', 'juta barel/hari'),
        2,
        title,
        say(
          'EIA estimate of the annual average for petroleum and other liquids, not just crude oil.',
          'Estimasi EIA untuk rata-rata tahunan produksi minyak bumi dan cairan lainnya, bukan hanya minyak mentah.',
        ),
        ['2020', 0.55],
      )
    case 'guyana-crude':
      return levels(
        '2020',
        [0.07, 0.75],
        say('million barrels/day', 'juta barel/hari'),
        2,
        title,
        say(
          'This rounded annual average includes lease condensate. It can’t tell us when wells opened.',
          'Rata-rata tahunan ini mencakup kondensat lapangan. Angka ini tidak menunjukkan kapan sumur mulai berproduksi.',
        ),
      )
    case 'us-crude-price':
      return levels(
        '2020',
        [36.86, 63.41],
        say('USD/barrel', 'USD/barel'),
        2,
        say(
          'What did the first buyer pay for US crude?',
          'Berapa harga minyak mentah AS bagi pembeli pertama?',
        ),
        say(
          'Annual average at first sale, not a price at the pump.',
          'Rata-rata tahunan saat penjualan pertama, bukan harga di SPBU.',
        ),
      )
    case 'argentina-lithium':
      return levels(
        '2024',
        [13800, 23000],
        say('tonnes', 'ton'),
        0,
        title,
        say(
          'Mined lithium content, not compound weight. The later figure is an estimate.',
          'Ini kandungan litium hasil tambang, bukan berat senyawa. Angka tahun kedua berupa estimasi.',
        ),
      )
    case 'sudan-displacement':
      return levels(
        '2023',
        [1496923, 2820737],
        say('people', 'orang'),
        0,
        title,
        say(
          'UNHCR’s refugee mandate includes people in refugee-like situations. This counts people from Sudan, not crossings.',
          'UNHCR juga menghitung orang asal Sudan yang situasinya serupa dengan pengungsi. Ini bukan jumlah penyeberangan perbatasan.',
        ),
      )
    case 'myanmar-conflicts':
      return levels(
        '2024',
        [6, 5],
        say('armed conflicts', 'konflik bersenjata'),
        0,
        say(
          'How many conflicts involved Myanmar’s government?',
          'Berapa konflik yang melibatkan pemerintah Myanmar?',
        ),
        say(
          'UCDP lists the government as a primary party. The count doesn’t measure intensity.',
          'UCDP mencatat pemerintah sebagai pihak utama. Jumlah konflik tidak mengukur intensitas pertempuran.',
        ),
      )
    case 'india-china-population':
      return {
        play: true,
        ...show(
          say('History replay', 'Putar sejarah'),
          say(
            'Who had more residents, India or China?',
            'Negara mana yang berpenduduk lebih banyak, India atau Tiongkok?',
          ),
          ['2016', '2020', '2021'],
          (i) =>
            [
              say(
                'Mid-2016 estimates: China led with 1,387.8 million residents to India’s 1,343.9 million.',
                'Estimasi pertengahan 2016: Tiongkok unggul dengan 1.387,8 juta penduduk, sedangkan India 1.343,9 juta.',
              ),
              say(
                'Mid-2020 estimates: China still led, with 1,411.1 million residents to India’s 1,402.6 million.',
                'Estimasi pertengahan 2020: Tiongkok masih unggul dengan 1.411,1 juta penduduk, sedangkan India 1.402,6 juta.',
              ),
              insight,
            ][i],
          ['CHN', 'CHN', 'IND'],
        ),
      }
    case 'argentina-growth':
      return {
        play: true,
        ...show(say('History replay', 'Putar sejarah'), title, ['2024', '2025'], (i) =>
          i === 0
            ? say(
                'Argentina’s real GDP growth was -1.4% in 2024. The economy shrank.',
                'Pertumbuhan PDB riil Argentina sebesar -1,4% pada 2024. Ekonomi menyusut.',
              )
            : insight,
        ),
      }
    case 'singapore-norway-crude':
      return battle(say(['Singapore', 'Norway'], ['Singapura', 'Norwegia']), 0)
    case 'congo-peru-copper':
      return battle([say('DR Congo', 'RD Kongo'), 'Peru'], 0)
    case 'france-poland-power':
      return battle(
        say(['France', 'Poland'], ['Prancis', 'Polandia']),
        1,
        say(
          'Which had higher lifecycle emissions per kWh?',
          'Di mana emisi daur hidup per kWh lebih tinggi?',
        ),
      )
    case 'mongolia-density':
      return battle(['Mongolia', 'Kazakhstan'], 0)
    case 'zimbabwe-lithium':
      return battle(['Zimbabwe', say('Chile', 'Cile')], 1)
    case 'central-asia-internet':
      return battle(['Kazakhstan', 'Uzbekistan'], 0)
    case 'central-asia-gold':
      return battle(
        ['Uzbekistan', 'Kazakhstan', say('Tie', 'Seri')],
        2,
        say(
          'Which mined more gold in the estimates?',
          'Siapa yang diperkirakan menambang lebih banyak emas?',
        ),
      )
    case 'australia-spain-solar':
      return battle(['Australia', say('Spain', 'Spanyol')], 1)
    case 'philippines-nickel':
      return battle(
        [say('Philippines', 'Filipina'), 'Australia'],
        0,
        say('Which country mined more nickel?', 'Negara mana yang menambang lebih banyak nikel?'),
      )
    case 'bangladesh-density':
      return battle(
        ['Bangladesh', 'India'],
        0,
        say(
          'Where did more people live per km² of land?',
          'Di mana penduduk per km² daratan lebih banyak?',
        ),
      )
    case 'andes-lithium-stock':
      return battle(
        [say('Chile', 'Cile'), 'Argentina'],
        1,
        say(
          'Which reported smaller lithium reserves?',
          'Siapa yang melaporkan cadangan litium lebih kecil?',
        ),
      )
    case 'mexico-germany-exports':
      return battle(
        say(['Mexico', 'Germany'], ['Meksiko', 'Jerman']),
        1,
        say(
          'Where were exports larger relative to GDP?',
          'Di mana rasio ekspor terhadap PDB lebih tinggi?',
        ),
      )
    case 'japan-nigeria-growth':
      return battle([say('Japan', 'Jepang'), 'Nigeria'], 0)
    case 'finland-sweden-forest':
      return battle(say(['Finland', 'Sweden'], ['Finlandia', 'Swedia']), 0)
    case 'nigeria-brazil':
      return battle(['Nigeria', say('Brazil', 'Brasil')], 0)
    case 'japan-korea-coal':
      return battle(say(['Japan', 'South Korea'], ['Jepang', 'Korea Selatan']), 0)
    case 'west-africa-gold':
      return battle(
        ['Ghana', say('South Africa', 'Afsel')],
        1,
        say('Which mined less gold?', 'Siapa yang menambang lebih sedikit emas?'),
      )
    case 'us-saudi-oil':
      return battle(say(['US', 'Saudi Arabia'], ['AS', 'Arab Saudi']), 0)
    case 'australia-nickel-stock':
      return battle(['Australia', say('Philippines', 'Filipina')], 0)
    case 'india-brazil-imports':
      return battle(['India', say('Brazil', 'Brasil')], 0)
    case 'egypt-ukraine-grain':
      return battle(
        say(['Egypt', 'Ukraine'], ['Mesir', 'Ukraina']),
        1,
        say(
          'Which harvested less dry cereal grain per hectare?',
          'Di mana hasil serealia kering per hektare lebih rendah?',
        ),
      )
    case 'indonesia-nickel': {
      const frame = clue(
        [say('Philippines', 'Filipina'), 'Indonesia', 'Australia'],
        1,
        say(
          'Which country mined about two thirds of the world’s nickel?',
          'Negara mana yang menambang sekitar dua pertiga nikel dunia?',
        ),
      )
      if (!frame.result) return frame
      const output = 2600000
      return {
        ...frame,
        readings: [{ text: measured(output, 0, say('tonnes', 'ton')), share: output / 3900000 }],
      }
    }
    case 'mexico-migration':
      return clue(
        say(['Mexico', 'Brazil', 'Argentina'], ['Meksiko', 'Brasil', 'Argentina']),
        0,
        say(
          'Net migration was -108,037 people. Whose outline is this?',
          'Migrasi netonya -108.037 jiwa. Ini bentuk negara mana?',
        ),
      )
    case 'kazakhstan-land':
      return clue(
        ['Mongolia', 'Uzbekistan', 'Kazakhstan'],
        2,
        say(
          'Which country used 79.2% of its land area for agriculture?',
          'Negara mana yang menggunakan 79,2% dari luas daratannya untuk pertanian?',
        ),
      )
    case 'new-zealand-renewables':
      return clue(
        say(['Japan', 'New Zealand', 'Philippines'], ['Jepang', 'Selandia Baru', 'Filipina']),
        1,
        say(
          'Ember puts renewable electricity generation here at 39.1 TWh. Which country is it?',
          'Menurut Ember, produksi listrik terbarukan di sini 39,1 TWh. Negara mana ini?',
        ),
      )
    case 'philippines-medical-credit':
      return clue(
        say(['Philippines', 'Japan', 'Indonesia'], ['Filipina', 'Jepang', 'Indonesia']),
        0,
        say(
          'Here, 37.7% of respondents aged 15+ borrowed for healthcare in the past year. Where?',
          'Di sini, 37,7% responden usia 15 tahun ke atas meminjam untuk berobat dalam setahun terakhir. Di mana?',
        ),
      )
    case 'yemen-red-sea':
      return show(
        explainer,
        title,
        say(['Red Sea', 'Israel', 'Count'], ['Laut Merah', 'Israel', 'Jumlah']),
        (i) =>
          [
            say(
              'In 2025, UCDP linked the UK, US and Yemeni governments to one dispute over the Red Sea, Bab al Mandab and the Gulf of Aden.',
              'Pada 2025, UCDP mencatat pemerintah Inggris Raya, AS, dan Yaman dalam satu sengketa terkait Laut Merah, Bab al Mandab, dan Teluk Aden.',
            ),
            say(
              'In 2025, UCDP listed the governments of Israel and Yemen in a separate conflict over government, not the Red Sea dispute.',
              'Pada 2025, UCDP mencatat pemerintah Israel dan Yaman dalam konflik terpisah terkait pemerintahan, bukan sengketa Laut Merah.',
            ),
            insight,
          ][i],
        ['GBR', 'ISR', 'YEM'],
      )
    case 'pakistan-border':
      return show(
        explainer,
        title,
        say(['Kashmir', 'Durand Line', 'Scope'], ['Kashmir', 'Garis Durand', 'Cakupan']),
        (i) =>
          [
            say(
              'In 2025, India’s government was also a party to the Kashmir dispute with Pakistan.',
              'Pada 2025, pemerintah India juga menjadi pihak dalam sengketa Kashmir dengan Pakistan.',
            ),
            say(
              'In 2025, Afghanistan’s government was also a party to the Durand Line dispute with Pakistan.',
              'Pada 2025, pemerintah Afganistan juga menjadi pihak dalam sengketa Garis Durand dengan Pakistan.',
            ),
            insight,
          ][i],
        ['IND', 'AFG', 'PAK'],
      )
    case 'cambodia-border':
      return explain(
        say(['Parties', 'World count'], ['Pihak', 'Total dunia']),
        say(
          'In 2025, UCDP linked both the Thai and Cambodian governments to the same border dispute.',
          'Pada 2025, UCDP mencatat pemerintah Thailand dan Kamboja sebagai pihak dalam sengketa perbatasan yang sama.',
        ),
        'THA',
      )
    case 'ukraine-war':
      return explain(
        say(['Parties', 'Threshold'], ['Pihak', 'Ambang']),
        say(
          'In 2025, UCDP listed the governments of Russia and Ukraine as parties. The markers don’t locate battles.',
          'Pada 2025, UCDP mencatat pemerintah Rusia dan Ukraina sebagai pihak. Penanda bukan lokasi pertempuran.',
        ),
        'RUS',
      )
    case 'mali-government':
      return explain(
        say(['Azawad', 'Count'], ['Azawad', 'Jumlah']),
        say(
          'In 2025, UCDP classified Azawad under both government and territory.',
          'Pada 2025, UCDP menggolongkan konflik Azawad sebagai sengketa kekuasaan sekaligus wilayah.',
        ),
      )
    case 'haiti-threshold':
      return explain(
        say(['Parties', 'Threshold'], ['Pihak', 'Ambang']),
        say(
          'In 2025, UCDP listed Haiti’s government and Viv Ansanm as parties to a war.',
          'Pada 2025, UCDP mencatat pemerintah Haiti dan Viv Ansanm sebagai pihak dalam perang.',
        ),
      )
    case 'syria-origin':
      return explain(
        say(['Origin', 'Count'], ['Asal', 'Jumlah']),
        say(
          'In 2025, Syria marks the country of origin, not where people found asylum.',
          'Pada 2025, Suriah menandai negara asal, bukan tempat orang memperoleh suaka.',
        ),
      )
    case 'uganda-asylum':
      return explain(
        say(['Asylum', 'Count'], ['Suaka', 'Jumlah']),
        say(
          'Uganda marks the host country in 2025. This is not a tally of new arrivals.',
          'Uganda menandai negara penampung pada 2025. Ini bukan jumlah kedatangan baru.',
        ),
      )
    case 'bangladesh-pakistan-asylum': {
      const hosts = ['Bangladesh', 'Pakistan']
      return show(
        explainer,
        title,
        [...hosts, say('Compare', 'Bandingkan')],
        (i) => {
          if (i === 2) return insight
          const count = [1178038, 1159038][i].toLocaleString(say('en', 'id'))
          return say(
            `In 2025, ${hosts[i]} hosted ${count} people under UNHCR’s refugee mandate, including people in refugee-like situations.`,
            `Pada 2025, ${hosts[i]} menampung ${count} orang dalam mandat pengungsi UNHCR, termasuk mereka yang situasinya serupa dengan pengungsi.`,
          )
        },
        card.countries,
      )
    }
    case 'kenya-phones':
      return quiz(say(['SIM cards', 'People'], ['Kartu SIM', 'Orang']), 1)
    case 'singapore-exports':
      return quiz(
        say(['Full sale', 'Value added'], ['Nilai jual', 'Nilai tambah']),
        0,
        say('What counts toward Singapore’s exports?', 'Apa yang dihitung dalam ekspor Singapura?'),
      )
    case 'qatar-income':
      return quiz(
        say(['Wages', 'GDP'], ['Upah', 'PDB']),
        1,
        say(
          'What did Qatar divide by its population to get about US$75,019 per person?',
          'Apa yang dibagi jumlah penduduk Qatar untuk mendapatkan sekitar US$75.019 per orang?',
        ),
      )
    case 'indonesia-internet':
      return quiz(say(['1 week', '3 months', '1 year'], ['1 minggu', '3 bulan', '1 tahun']), 1)
    case 'south-asia-phones':
      return quiz(
        say(['Yes', 'No'], ['Ya', 'Tidak']),
        0,
        say(
          'Did a basic phone for personal calls count in this survey?',
          'Apakah ponsel biasa untuk panggilan pribadi dihitung dalam survei ini?',
        ),
      )
    case 'malaysia-imports':
    case 'indonesia-power':
      return quiz(say(['Yes', 'No'], ['Ya', 'Tidak']), 1)
    case 'turkiye-prices':
      return quiz(
        say(['Output', 'Shopping'], ['Produksi', 'Belanja']),
        0,
        say(
          'Which prices did Türkiye’s GDP deflator track?',
          'Harga apa yang diukur oleh deflator PDB Turki?',
        ),
      )
    default:
      return explain(
        say(['Location', 'Evidence'], ['Lokasi', 'Bukti']),
        `${say('Map', 'Peta')}: ${card.countries.join(' · ')} · ${card.year} · ${card.source}`,
      )
  }
}

// Reading starts with the evidence. Only Play uses the original scored prompts.
export function storyTitle(card: FeedCard) {
  if (card.id === 'indonesia-nickel')
    return say(
      'What if Indonesia mined less nickel?',
      'Bagaimana jika produksi nikel Indonesia turun?',
    )
  if (card.id === 'hormuz-week')
    return say('What if the Strait of Hormuz closed?', 'Bagaimana jika Selat Hormuz ditutup?')
  if (card.id === 'indonesia-coal-exports')
    return say(
      'Can coal exports tell us who earned more?',
      'Siapa yang meraup lebih banyak dari ekspor batu bara?',
    )
  if (card.field) {
    const metric = say(...card.insight).split(' · ')[0]
    const places = card.field.places.map((p) => say(...p)).join(say(' and ', ' dan '))
    return card.field.places.length > 1
      ? say(
          `How do ${places} compare on ${metric.toLowerCase().replace('gdp', 'GDP')}?`,
          `Bagaimana perbandingan ${metric.toLowerCase().replace('pdb', 'PDB')} di ${places}?`,
        )
      : say(
          `${metric} in ${places} since ${card.field.start}`,
          `${metric} di ${places} sejak ${card.field.start}`,
        )
  }
  return say(...card.title)
}

export function storyScene(
  card: FeedCard,
  selection: number | undefined,
): FeedScene & { lede: string } {
  const prompt = storyTitle(card)
  const label = say('Scenario', 'Skenario')
  if (card.id === 'indonesia-nickel') {
    const cuts = [10, 25, 50]
    const cut = cuts[selection ?? 0]
    const tonnes = (2600000 * cut) / 100
    const share = measured((tonnes / 3900000) * 100, 1, '%')
    const output = measured(tonnes, 0, say('tonnes', 'ton'))
    return {
      prompt,
      label,
      lede: say(
        'Indonesia mined about two thirds of the world’s nickel in 2025. Try a cut in its output.',
        'Sekitar dua pertiga nikel dunia ditambang di Indonesia pada 2025. Coba kurangi produksinya.',
      ),
      choices: cuts.map((n) => '−' + n + '%'),
      result: say(
        `${output} less nickel, or ${share} of estimated world output, if other mines held steady.`,
        `Berkurang ${output}, setara ${share} estimasi produksi dunia jika produksi tambang lain tetap.`,
      ),
      readings: [{ text: output, share: cut / 100 }],
    }
  }
  if (card.id === 'hormuz-week')
    return {
      ...scene(card, selection ?? 2),
      prompt,
      lede: say(
        'Oil tankers would have to wait or find another route. How much oil would be affected?',
        'Kapal tanker harus menunggu atau mencari rute lain. Berapa banyak minyak yang terdampak?',
      ),
    }
  const frame = scene(card, selection)
  const insight = say(...card.insight).replace(yesNo, '')
  if (frame.play) return { ...frame, prompt, lede: selection === undefined ? insight : '' }
  const first = scene(card, 0)
  if (!first.verdict) return { ...frame, prompt, lede: selection === undefined ? insight : '' }
  const compare = card.countries.length === 2 && first.focus
  if (card.field && !compare) {
    const readings = first.readings
    const selected = selection === undefined ? undefined : readings?.[selection]
    return {
      label: say('Through time', 'Perubahan waktu'),
      play: true,
      prompt,
      choices: [card.field.start, card.year],
      lede: say(...card.field.note),
      readings: selected ? [selected] : readings,
      gap: first.gap,
      result: selected?.text ?? readings?.map((r) => r.text).join(' · ') ?? '',
    }
  }
  if (compare) {
    const readings = first.readings
    const choices = first.choices
    return {
      label: say('Compare places', 'Perbandingan wilayah'),
      prompt,
      choices,
      readings,
      lede:
        card.id === 'indonesia-coal-exports'
          ? say(
              'Indonesia shipped more coal, but earnings also depend on the price per tonne.',
              'Ekspor Indonesia lebih besar, tetapi pendapatan juga bergantung pada harga per ton.',
            )
          : card.field
            ? say(...card.field.note)
            : insight,
      result:
        readings && selection !== undefined
          ? readings.map((r, i) => choices[i] + ' ' + r.text).join(' · ')
          : '',
      gap: first.gap,
      focus: frame.focus,
    }
  }
  return {
    label: say('On the map', 'Di peta'),
    prompt,
    choices: [],
    result: '',
    lede: insight,
    readings: first.readings,
  }
}
