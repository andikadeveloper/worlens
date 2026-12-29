import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { demo } from '../atlas/demo.mjs'
import type { Catalog } from '../packages/domain/src/index.ts'
import type { ReadingTopic } from '../packages/atlas/src/facts.ts'
import { cards, type FeedCard } from '../packages/atlas/src/feed-catalog.ts'
import { evidenceQuestion, scene, storyScene } from '../packages/atlas/src/feed-scenes.ts'
import { cardTitle } from '../packages/atlas/src/feed-slide.ts'

function language(t: TestContext, lang = 'en') {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document')
  const documentElement = { lang }
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { documentElement } })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'document', previous)
    else Reflect.deleteProperty(globalThis, 'document')
  })
  return documentElement
}

function card(id: string) {
  const c = cards.find((item) => item.id === id)
  assert.ok(c, id)
  return c
}

test('coal guesses turn to the chosen exporter, then explain the estimate and its limits', (t) => {
  const locale = language(t)
  const coal = card('indonesia-coal-exports')
  const open = scene(coal, undefined)
  assert.equal(open.prompt, 'Who exported more coal?')
  assert.deepEqual(open.choices, ['Indonesia', 'Australia'])
  assert.equal(open.result, '')
  assert.equal(open.focus, undefined)
  assert.equal(scene(coal, 0).result, `Right. ${coal.insight[0]}`)
  assert.equal(scene(coal, 0).focus, 'IDN')
  assert.equal(scene(coal, 1).result, `Not quite. ${coal.insight[0]}`)
  assert.equal(scene(coal, 1).focus, 'AUS')
  locale.lang = 'id'
  assert.equal(scene(coal, undefined).prompt, 'Siapa yang lebih banyak mengekspor batu bara?')
  assert.equal(scene(coal, 0).result, `Benar. ${coal.insight[1]}`)
  assert.equal(scene(coal, 1).result, `Belum tepat. ${coal.insight[1]}`)
})

test('Hormuz uses Jan–Jun 2025 flows, not the map year, for each hypothetical closure', (t) => {
  const locale = language(t)
  const c = card('hormuz-week')
  assert.equal(c.year, '2026')
  assert.match(c.insight[0], /January–June 2025 average of 20.9 million barrels a day/)
  const open = scene(c, undefined)
  assert.equal(open.prompt, 'What if the strait closed?')
  assert.deepEqual(open.choices, ['1 day', '3 days', '7 days'])
  assert.ok(!open.play)
  for (const [i, days] of [1, 3, 7].entries()) {
    const volume = (days * 20.9).toFixed(1)
    locale.lang = 'en'
    const en = scene(c, i)
    assert.ok(en.result.startsWith(`${volume} million barrels`))
    assert.match(en.result, /reroute or delay, not lost production.*Jan–Jun 2025/)
    locale.lang = 'id'
    const id = scene(c, i)
    assert.equal(id.choices[i], `${days} hari`)
    assert.ok(id.result.startsWith(`${volume.replace('.', ',')} juta barel`))
    assert.match(id.result, /dialihkan atau ditunda, bukan produksi yang hilang.*Jan–Jun 2025/)
  }
})

const [, , profiles, catalog] = demo()
const topics: Catalog = catalog
const places: Record<string, { code: string }> = profiles
const byID = new Map(Object.entries(places).map(([name, { code }]) => [code, name]))
function reading(c: FeedCard, year: string, code = c.countries[0]) {
  const key = new URLSearchParams(c.hash.slice(1)).get('topic')
  const place = byID.get(code)
  assert.ok(key && place)
  const t = topics[key]
  assert.ok(t.kind !== 'text')
  const value = t.rows[place][year]
  assert.ok(Number.isFinite(value), `${c.id} ${year} ${code}`)
  return value
}

function checkPrinted(text: string, expected: string, label: string) {
  // Compare whole tokens, not the unsigned substring of a negative amount.
  const signedNumber =
    /(?:(?:US\$|(?!→)[\p{Dash}\p{Sm}\p{So}\p{Sk}])[\s\p{Cf}\uFE0F]*)*\d+(?:[.,]\d+)*/gu
  assert.ok(text.match(signedNumber)?.includes(expected), label)
}

for (const [j, locale] of ['en-US', 'id-ID'].entries()) {
  for (const c of cards) {
    const text = c.insight[j]
    const amounts = [...text.matchAll(/US\$\d+(?:[.,]\d+)*/g)]
    for (const [i, match] of amounts.entries()) {
      const amount = match[0]
      const label = `${c.id} ${locale}`
      test(`${label} checks the whole ${amount} in the evidence and scene`, (t) => {
        language(t, j ? 'id' : 'en')
        const open = scene(c, undefined)
        const digits = amount.slice(3)
        const reject = (source: string, expected: string, changed: string) => {
          checkPrinted(source, expected, label)
          const mutated = source.replace(expected, changed)
          assert.notEqual(mutated, source)
          assert.throws(
            () => checkPrinted(mutated, expected, label),
            { code: 'ERR_ASSERTION', message: new RegExp(`^${label}\\b`) },
            `${label}: ${expected} → ${changed}`,
          )
        }
        // Time maps put USD after the level. Quizzes repeat the prefixed amount.
        const prefixed = [text]
        if (!open.play)
          prefixed.push(open.prompt, ...open.choices.map((_, n) => scene(c, n).result))
        const frame = open.play ? scene(c, i).result : undefined
        for (const sign of ['−', '-', '- ', '−\u202f', '–', '‑', '﹣', '－', '➖', '±', '+']) {
          if (frame !== undefined) reject(frame, digits, sign + digits)
          for (const source of prefixed) {
            reject(source, amount, sign + amount)
            reject(source, amount, `US$${sign}${digits}`)
          }
        }
      })
    }
  }
}

test('time maps use dated national levels at the precision of the bilingual cards', (t) => {
  const locale = language(t)
  for (const [id, start, scale, digits] of [
    ['brazil-forest', '2016', 1, 1],
    ['kenya-power', '2016', 1, 1],
    ['vietnam-solar', '2020', 1, 1],
    ['vietnam-exports', '2016', 1, 1],
    ['china-gdp', '2016', 1e12, 2],
    ['us-defense', '2016', 1e3, 1],
    ['guyana-crude', '2020', 1e3, 2],
    ['us-crude-price', '2020', 1, 2],
    ['argentina-lithium', '2024', 1, 0],
    ['sudan-displacement', '2023', 1, 0],
    ['myanmar-conflicts', '2024', 1, 0],
  ] as const) {
    const c = card(id)
    const open = scene(c, undefined)
    assert.deepEqual(open.choices, [start, c.year], id)
    assert.ok(open.play && open.unit && open.values, id)
    assert.equal(open.values.length, open.choices.length)
    for (const [i, year] of open.choices.entries()) {
      const level = reading(c, year) / scale
      assert.equal(open.values[i], Number(level.toFixed(digits)), id)
      for (const [index, lang] of ['en', 'id'].entries()) {
        locale.lang = lang
        const printed = level.toLocaleString(lang, {
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        })
        const frame = scene(c, i)
        const label = `${id} ${index ? 'id-ID' : 'en-US'} ${year}`
        checkPrinted(c.insight[index], open.unit.includes('USD') ? `US$${printed}` : printed, label)
        checkPrinted(frame.result, printed, label)
        assert.ok(frame.result.includes(year), frame.result)
        assert.ok(!frame.result.includes(open.choices[1 - i]), id)
      }
    }
  }
  locale.lang = 'en'
  const forest = scene(card('brazil-forest'), 0)
  assert.equal(forest.prompt, 'How much of Brazil’s land was forest?')
  assert.equal(forest.unit, '%')
  assert.match(forest.result, /61.4% in 2016.*natural and planted forests.*not forest locations/)
  const solar = card('vietnam-solar')
  assert.ok(reading(solar, solar.year) > 2 * reading(solar, '2020'))
  assert.match(scene(card('us-defense'), 1).result, /fiscal.*current dollars/i)
  assert.match(scene(card('sudan-displacement'), 0).result, /UNHCR.*refugee-like/)
  assert.match(scene(card('argentina-lithium'), 1).result, /estimate/)
  assert.match(scene(card('myanmar-conflicts'), 1).result, /primary party.*intensity/)
  locale.lang = 'id'
  assert.match(
    scene(card('brazil-forest'), 1).result,
    /58,5% pada 2024.*hutan alam.*bukan lokasi hutan/,
  )
})

test('Brazil’s forest scenes use land area and include natural and planted forests', (t) => {
  const locale = language(t)
  const c = card('brazil-forest')
  for (const [j, lang] of ['en', 'id'].entries()) {
    locale.lang = lang
    const open = scene(c, undefined)
    assert.match(open.prompt, j ? /Berapa persen.*daratan Brasil.*hutan/ : /Brazil’s land.*forest/)
    for (const i of [0, 1]) {
      const scope = j ? 'hutan alam dan hutan tanaman' : 'natural and planted forests'
      assert.ok(c.insight[j].includes(scope))
      assert.ok(scene(c, i).result.includes(scope))
    }
  }
})

test('Venezuela’s partial rebound uses three EIA supply estimates, not crude alone', (t) => {
  const locale = language(t)
  const c = card('venezuela-liquids')
  assert.equal(c.hash, '#topic=liquids-supply&year=2025&country=VEN')
  assert.equal(topics['liquids-supply'].unit, 'thousand barrels per day')
  const years = ['2016', '2020', '2025']
  const levels = years.map((year) => reading(c, year) / 1000)
  assert.ok(levels[1] < levels[2] && levels[2] < levels[0] / 2)
  for (const [j, lang] of ['en', 'id'].entries()) {
    locale.lang = lang
    const open = scene(c, undefined)
    assert.ok(open.play)
    assert.deepEqual(open.choices, years)
    assert.deepEqual(
      open.values,
      levels.map((v) => Number(v.toFixed(2))),
    )
    const unit = j ? 'juta barel/hari' : 'million barrels/day'
    assert.equal(open.unit, unit)
    for (const [i, year] of years.entries()) {
      const n = levels[i].toLocaleString(lang, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
      const { result } = scene(c, i)
      assert.ok(result.startsWith(`${n} ${unit} ${j ? 'pada' : 'in'} ${year}.`), result)
      assert.match(
        result,
        j
          ? /Estimasi.*rata-rata.*bukan hanya minyak mentah/
          : /estimate.*annual average.*not just crude/,
      )
    }
    assert.match(c.insight[j], j ? /kurang dari separuh/ : /less than half/)
  }
})

test('history follows the annual population leader, never an exact crossover date', (t) => {
  const locale = language(t)
  const c = card('india-china-population')
  const open = scene(c, undefined)
  assert.ok(open.play)
  assert.deepEqual(open.choices, ['2016', '2020', '2021'])
  for (const [i, year] of open.choices.entries()) {
    const india = reading(c, year, 'IND'),
      china = reading(c, year, 'CHN')
    const leader = india > china ? 'IND' : 'CHN'
    for (const lang of ['en', 'id']) {
      locale.lang = lang
      const { focus, result } = scene(c, i)
      assert.equal(focus, leader)
      assert.ok(result.includes(year))
      for (const value of [india, china])
        assert.ok(
          result.includes(
            (value / 1e6).toLocaleString(lang, {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            }),
          ),
          result,
        )
      if (year !== '2021') assert.doesNotMatch(result, /2021/)
    }
  }
  assert.equal(scene(c, 2).result, c.insight[1])
})

function checkGrowth(c: FeedCard, locale: string) {
  const open = scene(c, undefined)
  assert.ok(open.play)
  assert.equal(open.values, undefined)
  assert.deepEqual(open.choices, ['2024', '2025'])
  const rates: string[] = []
  for (const [i, year] of open.choices.entries()) {
    const result = scene(c, i).result
    const rate = reading(c, year).toLocaleString(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })
    const label = `${c.id} ${locale} ${year}`
    assert.ok(result.includes(year), label)
    // The recovery frame repeats the contraction. Compare whole rates, not unsigned substrings.
    rates.push(`${rate}%`)
    assert.deepEqual(result.match(/[^\p{L}\s][^\p{L}]*%/gu), rates, label)
  }
}

for (const [i, locale] of ['en-US', 'id-ID'].entries()) {
  test(`${locale} growth replay keeps signs and years without unsigned map levels`, (t) => {
    language(t, i ? 'id' : 'en')
    const c = card('argentina-growth')
    checkGrowth(c, locale)
    const rate = i ? '4,5%' : '4.5%'
    for (const prefix of ['−', '-', '- ', '−\u202f', '1']) {
      const insight: [string, string] = [...c.insight]
      insight[i] = insight[i].replace(rate, prefix + rate)
      assert.notEqual(insight[i], c.insight[i])
      assert.throws(() => checkGrowth({ ...c, insight }, locale), {
        code: 'ERR_ASSERTION',
        message: new RegExp(`^${c.id} ${locale} 2025\\b`),
      })
    }
  })
}

test('country answers match the requested direction in the dated rows, including zero and a tie', (t) => {
  const locale = language(t)
  const lower = new Set([
    'singapore-norway-crude',
    'mongolia-density',
    'japan-nigeria-growth',
    'west-africa-gold',
    'andes-lithium-stock',
    'egypt-ukraine-grain',
  ])
  for (const c of cards.filter(
    (c) =>
      c.countries.length === 2 &&
      !['india-china-population', 'bangladesh-pakistan-asylum', 'south-asia-phones'].includes(c.id),
  )) {
    const [a, b] = c.countries.map((code) => reading(c, c.year, code))
    const right = a === b ? 2 : Number(lower.has(c.id) ? b < a : b > a)
    for (const [j, lang] of ['en', 'id'].entries()) {
      locale.lang = lang
      const open = scene(c, undefined)
      assert.equal(open.choices.length, a === b ? 3 : 2, c.id)
      for (const [i, name] of open.choices.entries()) {
        const answer = scene(c, i)
        assert.equal(answer.focus, c.countries[i], c.id)
        if (i < 2)
          assert.ok(
            c.insight[j].includes(name === 'Afsel' ? 'Afrika Selatan' : name),
            `${c.id}: ${name}`,
          )
        assert.equal(answer.result.startsWith(j === 0 ? 'Right.' : 'Benar.'), i === right, c.id)
        const verdict = i === right ? ['Right.', 'Benar.'] : ['Not quite.', 'Belum tepat.']
        const evidence =
          c.id === 'philippines-nickel'
            ? c.insight[j].slice(j === 0 ? 'Yes. '.length : 'Ya. '.length)
            : c.insight[j]
        assert.equal(answer.result, `${verdict[j]} ${evidence}`, c.id)
      }
    }
  }
  assert.equal(scene(card('central-asia-gold'), 2).choices[2], 'Seri')
})

test('expanded yes/no evidence restores a rephrased catalog question in either language', (t) => {
  const locale = language(t)
  for (const [j, lang] of ['en', 'id'].entries()) {
    locale.lang = lang
    for (const id of [
      'new-zealand-renewables',
      'philippines-nickel',
      'brazil-forest',
      'vietnam-solar',
    ]) {
      const c = card(id)
      for (const pick of [undefined, 0, 1]) {
        const { prompt } = scene(c, pick)
        assert.notEqual(prompt, c.title[j])
        assert.equal(evidenceQuestion(c, prompt), c.title[j])
      }
      assert.equal(evidenceQuestion(c, c.title[j]), undefined)
    }
    const coal = card('indonesia-coal-exports')
    assert.equal(evidenceQuestion(coal, scene(coal, undefined).prompt), undefined)
  }
})

test('nickel asks for a country rather than a yes or no answer', (t) => {
  const locale = language(t)
  const nickel = card('philippines-nickel')
  assert.equal(scene(nickel, undefined).prompt, 'Which country mined more nickel?')
  assert.deepEqual(scene(nickel, undefined).choices, ['Philippines', 'Australia'])
  locale.lang = 'id'
  assert.equal(scene(nickel, undefined).prompt, 'Negara mana yang menambang lebih banyak nikel?')
  assert.deepEqual(scene(nickel, undefined).choices, ['Filipina', 'Australia'])
})

test('the Kazakhstan clue uses land area, not the whole country or just cropland', (t) => {
  const locale = language(t)
  const c = card('kazakhstan-land')
  const share = reading(c, c.year)
  for (const [j, lang] of ['en', 'id'].entries()) {
    locale.lang = lang
    const denominator = j === 0 ? 'land area' : 'luas daratan'
    const { prompt } = scene(c, undefined)
    assert.ok(prompt.includes(`${share.toLocaleString(lang, { maximumFractionDigits: 1 })}%`))
    for (const text of [prompt, c.title[j], c.insight[j]])
      assert.ok(text.includes(denominator), text)
  }
})

test('story links name the localized explainer and retain distinct catalog identities', (t) => {
  const locale = language(t)
  for (const lang of ['en', 'id']) {
    locale.lang = lang
    const titles = cards.map(cardTitle)
    assert.equal(new Set(titles).size, cards.length)
    for (const c of cards) {
      const open = storyScene(c, undefined)
      assert.equal(cardTitle(c), open.prompt, c.id)
      assert.ok(open.lede.trim(), c.id)
      assert.ok(!open.verdict && !open.secret, c.id)
      for (const [index] of open.choices.entries())
        assert.doesNotMatch(
          storyScene(c, index).result,
          /Right\.|Not quite\.|Benar\.|Belum tepat\./,
          c.id,
        )
    }
  }
})

test('silhouette clues hide the country until a guess and focus only the real answer', (t) => {
  const locale = language(t)
  for (const [id, en, idName] of [
    ['indonesia-nickel', 'Indonesia', 'Indonesia'],
    ['mexico-migration', 'Mexico', 'Meksiko'],
    ['kazakhstan-land', 'Kazakhstan', 'Kazakhstan'],
    ['new-zealand-renewables', 'New Zealand', 'Selandia Baru'],
    ['philippines-medical-credit', 'Philippines', 'Filipina'],
  ]) {
    const c = card(id)
    for (const [j, name] of [en, idName].entries()) {
      locale.lang = j === 0 ? 'en' : 'id'
      const open = scene(c, undefined)
      assert.ok(open.secret && !open.focus && !open.result)
      assert.ok(!open.prompt.includes(name))
      assert.ok(open.choices.includes(name))
      assert.equal(open.choices.length, 3)
      for (const [i, pick] of open.choices.entries()) {
        const answer = scene(c, i)
        assert.equal(answer.focus, c.countries[0])
        assert.equal(answer.result.startsWith(j === 0 ? 'Right.' : 'Benar.'), pick === name, id)
        if (id === 'new-zealand-renewables') {
          const verdict = pick === name ? ['Right.', 'Benar.'] : ['Not quite.', 'Belum tepat.']
          const evidence = c.insight[j].slice(j === 0 ? 'No. '.length : 'Tidak. '.length)
          assert.equal(answer.result, `${verdict[j]} ${evidence}`)
          assert.ok(evidence.startsWith('Ember ') && evidence.includes(name))
          assert.ok(evidence.includes(j === 0 ? '39.1 TWh in 2025' : '39,1 TWh pada 2025'))
        } else assert.ok(answer.result.endsWith(c.insight[j]))
      }
    }
  }
})

test('Yemen’s Red Sea record and the separate conflict with Israel have distinct primary parties', (t) => {
  const locale = language(t)
  const c = card('yemen-red-sea')
  assert.equal(c.hash, '#topic=state-conflicts&year=2025&country=YEM')
  const layer: ReadingTopic = topics['state-conflicts']
  const records = layer.events?.[c.year].filter((e) => e.names.includes('Yemen'))
  assert.ok(records)
  assert.equal(new Set(records.map((e) => e.id)).size, reading(c, c.year))
  const sea = records.find((e) => e.id === 16099)
  assert.equal(sea?.issue, 'Territory: Red Sea, Bab al Mandab and Gulf of Aden')
  assert.deepEqual(sea.names, ['United Kingdom', 'United States of America', 'Yemen'])
  const separate = records.find((e) => e.id === 16470)
  assert.equal(separate?.issue, 'Government')
  assert.deepEqual(separate.names, ['Israel', 'Yemen'])
  for (const [j, lang] of ['en', 'id'].entries()) {
    locale.lang = lang
    const [redSea, israel, count] = [0, 1, 2].map((i) => scene(c, i))
    assert.deepEqual(
      redSea.choices,
      j ? ['Laut Merah', 'Israel', 'Jumlah'] : ['Red Sea', 'Israel', 'Count'],
    )
    assert.deepEqual([redSea.focus, israel.focus, count.focus], ['GBR', 'ISR', 'YEM'])
    assert.match(
      redSea.result,
      j
        ? /2025.*Inggris Raya.*AS.*Bab al Mandab.*Teluk Aden/
        : /2025.*UK.*US.*Bab al Mandab.*Gulf of Aden/,
    )
    assert.match(
      israel.result,
      j ? /2025.*Israel.*Yaman.*terpisah/ : /2025.*Israel.*Yemen.*separate/,
    )
    assert.equal(count.result, c.insight[j])
    assert.match(
      count.result,
      j
        ? /pihak utama.*4 konflik bersenjata.*bukan lokasi/
        : /primary party.*4 armed conflicts.*not.*locations/,
    )
  }
})

test('geopolitics stages distinguish government parties, thresholds and territorial claims', (t) => {
  const locale = language(t)
  const pakistan = card('pakistan-border')
  const kashmir = scene(pakistan, 0),
    durand = scene(pakistan, 1)
  assert.deepEqual(kashmir.choices, ['Kashmir', 'Durand Line', 'Scope'])
  assert.equal(kashmir.focus, 'IND')
  assert.match(kashmir.result, /2025.*India.*government.*Kashmir/)
  assert.equal(durand.focus, 'AFG')
  assert.match(durand.result, /2025.*Afghanistan.*government.*Durand Line/)
  assert.match(scene(pakistan, 2).result, /5 state-based.*don’t settle territorial claims/)
  for (const [id, code] of [
    ['cambodia-border', 'THA'],
    ['ukraine-war', 'RUS'],
    ['mali-government', 'MLI'],
    ['haiti-threshold', 'HTI'],
  ]) {
    const c = card(id)
    locale.lang = 'en'
    const opening = scene(c, 0)
    assert.equal(opening.focus, code)
    assert.ok(opening.result.includes(c.year))
    assert.equal(scene(c, 1).result, c.insight[0])
    locale.lang = 'id'
    assert.equal(scene(c, 1).result, c.insight[1])
  }
  assert.match(scene(card('ukraine-war'), 1).result, /1.000 kematian.*bukan di setiap negara/)
  assert.match(scene(pakistan, 1).result, /Afganistan.*Garis Durand/)
})

test('the 2023 asylum comparison reverses the order in 2022 without treating stocks as arrivals', (t) => {
  const locale = language(t)
  const c = card('chad-ethiopia-asylum')
  assert.equal(c.hash, '#topic=refugees-hosted&year=2023&country=TCD&vs=ETH')
  assert.ok(reading(c, '2022', 'TCD') < reading(c, '2022', 'ETH'))
  assert.ok(reading(c, '2023', 'TCD') > reading(c, '2023', 'ETH'))
  for (const [j, lang] of ['en', 'id'].entries()) {
    locale.lang = lang
    const open = scene(c, undefined)
    assert.deepEqual(open.choices, j ? ['Chad', 'Etiopia'] : ['Chad', 'Ethiopia'])
    assert.match(open.prompt, j ? /2022.*lebih banyak.*2023/ : /2022.*more.*2023/)
    assert.match(
      c.insight[j],
      j ? /UNHCR.*serupa.*bukan.*kedatangan/ : /UNHCR.*refugee-like.*not.*arrivals/,
    )
    for (const year of ['2022', '2023']) {
      const pair = c.countries.map((code) => reading(c, year, code).toLocaleString(lang))
      const sentence = c.insight[j].split(year)[1].split('2023')[0]
      assert.ok(sentence.includes(pair[0]) && sentence.includes(pair[1]), sentence)
    }
  }
})

test('refugee perspectives keep origin, asylum and arrivals distinct', (t) => {
  language(t)
  const c = card('bangladesh-pakistan-asylum')
  for (const [i, code] of c.countries.entries()) {
    const pick = scene(c, i)
    assert.equal(pick.focus, code)
    assert.ok(pick.result.includes(reading(c, c.year, code).toLocaleString('en')))
    assert.match(pick.result, /UNHCR.*refugee-like/)
  }
  assert.match(scene(card('syria-origin'), 0).result, /origin/)
  assert.match(scene(card('uganda-asylum'), 0).result, /not.*arrivals/)
})

test('the per-person quiz repeats the rounded dollar amount in the question and both answers', (t) => {
  const languageSetting = language(t)
  const c = card('qatar-income')
  for (const [j, locale] of ['en-US', 'id-ID'].entries()) {
    languageSetting.lang = j ? 'id' : 'en'
    const amount = `US$${reading(c, c.year).toLocaleString(locale, { maximumFractionDigits: 0 })}`
    const open = scene(c, undefined)
    const answers = open.choices.map((_, i) => scene(c, i).result)
    for (const text of [c.insight[j], open.prompt, ...answers])
      checkPrinted(text, amount, `${c.id} ${locale}`)
  }
})

test('concept checks distinguish what each figure can support from what it cannot', (t) => {
  const locale = language(t)
  for (const [id, en, idText] of [
    ['kenya-phones', 'People', 'Orang'],
    ['singapore-exports', 'Full sale', 'Nilai jual'],
    ['qatar-income', 'GDP', 'PDB'],
    ['indonesia-internet', '3 months', '3 bulan'],
    ['south-asia-phones', 'Yes', 'Ya'],
    ['malaysia-imports', 'No', 'Tidak'],
    ['indonesia-power', 'No', 'Tidak'],
    ['turkiye-prices', 'Output', 'Produksi'],
  ]) {
    const c = card(id)
    for (const [j, key] of [en, idText].entries()) {
      locale.lang = j === 0 ? 'en' : 'id'
      const open = scene(c, undefined)
      assert.ok(open.choices.includes(key), id)
      for (const [i, pick] of open.choices.entries()) {
        const result = scene(c, i).result
        assert.equal(result.startsWith(j === 0 ? 'Right.' : 'Benar.'), pick === key, id)
        assert.ok(result.endsWith(c.insight[j]))
      }
    }
  }
})

test('new IDs offer the cited evidence or a location without assuming the answer', (t) => {
  const locale = language(t)
  const c = { ...card('kenya-phones'), id: 'another-reading' }
  assert.deepEqual(scene(c, undefined).choices, ['Location', 'Evidence'])
  assert.equal(scene(c, 0).focus, 'KEN')
  assert.ok(scene(c, 0).result.includes(c.source))
  assert.equal(scene(c, 1).result, c.insight[0])
  locale.lang = 'id'
  assert.deepEqual(scene(c, undefined).choices, ['Lokasi', 'Bukti'])
  assert.equal(scene(c, 1).result, c.insight[1])
})

test('field timelines and direction questions follow the printed years and actual rows', (t) => {
  const locale = language(t)
  const singles = cards.filter((c) => c.id.startsWith('field-') && c.countries.length === 1)
  assert.equal(singles.length, 63)
  for (const c of singles) {
    for (const [j, lang] of ['en', 'id'].entries()) {
      locale.lang = lang
      const years = c.insight[j].match(/\b20[12]\d\b/g) ?? []
      assert.equal(years.length, 2, c.id)
      assert.equal(years[1], c.year)
      assert.ok(years[0] < years[1])
      const [a, b] = years.map((y) => reading(c, y))
      assert.notEqual(a, b)
      const open = scene(c, undefined)
      if (c.format === 'history') {
        assert.ok(open.play && open.unit && open.values)
        assert.deepEqual(open.choices, years)
        assert.equal(open.values[0] < open.values[1], a < b)
        for (const [n, y] of years.entries()) {
          const answer = scene(c, n).result
          assert.ok(answer.includes(y) && !answer.includes(years[1 - n]))
        }
      } else {
        assert.equal(c.format, 'quiz')
        assert.deepEqual(open.choices, j ? ['Naik', 'Turun'] : ['Higher', 'Lower'])
        for (const n of [0, 1])
          assert.equal(
            scene(c, n).result.startsWith(j ? 'Benar.' : 'Right.'),
            n === Number(a > b),
            c.id,
          )
      }
    }
  }
})

test('every scene has compact localized choices and resets invalid selections without spoilers', (t) => {
  const locale = language(t)
  for (const c of cards) {
    locale.lang = 'en'
    const en = scene(c, undefined)
    for (const lang of ['en', 'id']) {
      locale.lang = lang
      const open = scene(c, undefined)
      assert.equal(open.result, '')
      assert.equal(open.focus, undefined)
      assert.ok(open.choices.length >= 2 && open.choices.length <= 3, c.id)
      assert.equal(new Set(open.choices).size, open.choices.length)
      for (const bad of [-1, 0.5, NaN, open.choices.length])
        assert.deepEqual(scene(c, bad), open, c.id)
      if (lang === 'id') {
        assert.notEqual(open.prompt, en.prompt, c.id)
        assert.notEqual(open.label, en.label, c.id)
        assert.equal(open.choices.length, en.choices.length)
      }
      for (const [i, choice] of open.choices.entries()) {
        assert.match(choice, /^.{1,13}$/u, c.id)
        const picked = scene(c, i)
        assert.ok(picked.result.trim(), c.id)
        if (picked.focus) assert.ok(byID.has(picked.focus), picked.focus)
        if (lang === 'id') {
          locale.lang = 'en'
          assert.notEqual(picked.result, scene(c, i).result, c.id)
          locale.lang = 'id'
        }
      }
    }
  }
})
test('a guess reveals the observed gap, not the magnitude of the chosen country', (t) => {
  const locale = language(t)
  for (const [id, en, ind] of [
    ['field-copper-idn-aus-2025', 'Australia +20,000 tonnes', 'Australia +20.000 ton metrik'],
    ['field-gdp-growth-ind-jpn-2025', 'India +6.6 percentage points', 'India +6,6 poin persentase'],
    ['field-solar-pak-2025', '2016 → 2025: +35.5 TWh', '2016 → 2025: +35,5 TWh'],
  ]) {
    const c = card(id)
    for (const [lang, text] of [
      ['en', en],
      ['id', ind],
    ]) {
      locale.lang = lang
      assert.equal(scene(c, undefined).gap, undefined)
      for (const pick of [0, 1]) assert.equal(scene(c, pick).gap, text)
    }
  }
})
test('map callouts keep years, units, display precision and scenario scale', (t) => {
  const locale = language(t)
  for (const id of ['field-solar-pak-2025', 'venezuela-liquids', 'hormuz-week'])
    assert.equal(scene(card(id), undefined).readings, undefined)
  assert.deepEqual(
    scene(card('field-solar-pak-2025'), 1).readings?.map((r) => r.text),
    ['2016 · 0.7 TWh', '2025 · 36.2 TWh'],
  )
  assert.deepEqual(scene(card('venezuela-liquids'), 1).readings, [
    { text: '2020 · 0.55 million barrels/day', share: 0.55 / 2.33 },
  ])
  assert.deepEqual(scene(card('kenya-power'), 1).readings, [{ text: '2024 · 77.0%', share: 0.77 }])
  locale.lang = 'id'
  assert.deepEqual(scene(card('hormuz-week'), 1).readings, [
    { text: '62,7 juta barel', share: 3 / 7 },
  ])
  assert.deepEqual(
    scene(card('field-solar-pak-2025'), 0).readings?.map((r) => r.text),
    ['2016 · 0,7 TWh', '2025 · 36,2 TWh'],
  )
})

test('opening stories only show measured quantities after a choice', (t) => {
  const locale = language(t)
  const coal = card('indonesia-coal-exports'),
    nickel = card('indonesia-nickel')
  for (const item of [coal, nickel])
    for (const n of [undefined, -1, 3]) {
      assert.equal(scene(item, n).readings, undefined)
      assert.equal(scene(item, n).gap, undefined)
    }
  assert.deepEqual(scene(nickel, 0).readings, [
    { text: '2,600,000 tonnes', share: 2600000 / 3900000 },
  ])
  assert.equal(scene(coal, 1).gap, 'Indonesia +167.9 million tonnes')
  assert.deepEqual(
    scene(coal, 1).readings?.map((r) => r.text),
    ['523.9 million tonnes', '356.0 million tonnes'],
  )
  locale.lang = 'id'
  assert.equal(scene(coal, 0).gap, 'Indonesia +167,9 juta ton')
  assert.equal(scene(nickel, 1).readings?.[0].text, '2.600.000 ton')
})
