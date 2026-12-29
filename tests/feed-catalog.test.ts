import assert from 'node:assert/strict'
import { test } from 'node:test'

import { demo } from '../atlas/demo.mjs'
import { cards, type FeedCard } from '../packages/atlas/src/feed-catalog.ts'
import { parseRoute } from '../packages/atlas/src/routes.ts'
import type { Catalog } from '../packages/domain/src/index.ts'

const [, , profiles, catalog, passages] = demo()
const topics: Catalog = catalog
const places: Record<string, { code: string }> = profiles
const byID = new Map(Object.entries(places).map(([name, { code }]) => [code, name]))

test('all five globe stories have a matching discovery question', () => {
  const stories = cards.filter((card) => card.story)
  const expected = [
    ['nickel', 'nickel', 'IDN', /nickel/i, /nikel/i],
    ['hormuz', 'routes', 'OMN', /Hormuz/, /Hormuz/],
    ['china', 'gdp', 'CHN', /China/, /Tiongkok/],
    ['income', 'oil', 'SGP', /Singapore/, /Singapura/],
    ['population', 'population', 'IND', /India/, /India/],
  ] as const
  assert.equal(stories.length, expected.length)
  for (const [story, topic, code, en, id] of expected) {
    const card = stories.find((c) => c.story === '#story=' + story)
    assert.ok(card, story)
    assert.ok(card.hash.startsWith(`#topic=${topic}&year=${card.year}&country=${code}`))
    assert.match(card.title[0], en)
    assert.match(card.title[1], id)
  }
})

const vocabulary = {
  topics:
    'trade energy resources economy conflict diplomacy history security geography technology politics population climate',
  regions:
    'southeast-asia east-asia south-asia middle-east europe north-america latin-america africa oceania central-asia',
  format: 'fact map history compare scenario quiz',
  level: 'beginner intermediate advanced',
}

test('the collection retains 60 originals and includes 168 distinct field questions', () => {
  assert.equal(cards.length, 228)
  assert.equal(new Set(cards.flatMap((c) => c.countries)).size, 105)
  const field = cards.filter((card) => card.id.startsWith('field-'))
  const groups = new Set(field.map((c) => c.hash.split('&')[0]))
  assert.equal(groups.size, 21)
  for (const topic of groups) {
    const exercises = field.filter((c) => c.hash.split('&')[0] === topic)
    assert.equal(exercises.filter((c) => c.format === 'compare').length, 5, topic)
    assert.equal(exercises.filter((c) => c.format === 'history').length, 2, topic)
    assert.equal(exercises.filter((c) => c.format === 'quiz').length, 1, topic)
    for (const c of exercises) {
      assert.ok(c.field)
      assert.notEqual(c.field.values[0], c.field.values[1], c.id)
    }
  }
  assert.equal(cards.filter((card) => !card.id.startsWith('field-')).length, 60)
  assert.ok(new Set(field.flatMap((c) => c.countries)).size >= 75)
  for (const field of ['topics', 'regions', 'format', 'level'] as const) {
    const values = cards.flatMap((c) => [c[field]].flat())
    assert.deepEqual(new Set(values), new Set(vocabulary[field].split(' ')), field)
  }
  assert.ok(new Set(cards.map((c) => new URLSearchParams(c.hash.slice(1)).get('topic'))).size >= 25)
  for (const key of ['id', 'hash'] as const)
    assert.equal(new Set(cards.map((c) => c[key])).size, cards.length, key)
  for (const locale of [0, 1])
    for (const key of ['title', 'insight'] as const)
      assert.equal(new Set(cards.map((c) => c[key][locale])).size, cards.length, key)
})

function checkCopy(c: FeedCard) {
  assert.match(c.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  for (const tags of [c.countries, c.topics, c.regions]) {
    assert.ok(tags.length > 0, c.id)
    assert.equal(new Set(tags).size, tags.length, c.id)
  }
  for (const pair of [c.title, c.insight]) {
    assert.equal(pair.length, 2)
    assert.notEqual(pair[0], pair[1])
    for (const text of pair) {
      assert.equal(text, text.trim())
      assert.doesNotMatch(text, /[<>]|https?:|\b(?:TODO|TBD|FIXME|lorem)\b/i)
    }
  }
  for (const title of c.title) assert.match(title, /^.{12,105}\?$/u)
  for (const insight of c.insight) {
    assert.ok(insight.length >= 70 && insight.length <= 265, insight)
    assert.ok(insight.includes(c.year), insight)
  }
  assert.equal(new URL(c.url).protocol, 'https:')
}

test('copy, citations and globe destinations agree with the Community build', () => {
  for (const c of cards) {
    checkCopy(c)
    assert.match(c.hash, /^#topic=[a-z0-9-]+&year=\d{4}&country=[A-Z]{3}(?:&vs=[A-Z]{3})?$/)
    const route = parseRoute(c.hash, {
      catalog: topics,
      byID,
      sample: true,
      modelInputs: {},
      timeEligible: () => false,
      data: (name, t) => t.rows[name],
      linkedPassages: () => [],
    })
    assert.ok(route?.x, c.id)
    const { x, z, t, y, u } = route
    assert.equal(y, c.year)
    assert.deepEqual(
      c.countries,
      u.has('vs') ? [u.get('country'), u.get('vs')] : [u.get('country')],
    )
    if (c.format === 'compare') assert.ok(z, c.id)
    assert.equal(c.url, t.url, c.id)
    if (t.id === 'routes') {
      assert.equal(c.source, 'EIA · Table 3 · Vortexa')
      assert.deepEqual(t.rows[x], { routes: ['hormuz'] })
      const routes: { id: string; coasts: string[] }[] = passages
      assert.ok(routes.some((p) => p.id === 'hormuz' && p.coasts.includes(x)))
    } else {
      assert.equal(c.source, t.source, c.id)
      assert.notEqual(t.kind, 'text')
      if (t.kind !== 'text')
        for (const place of z ? [x, z] : [x]) assert.ok(Number.isFinite(t.rows[place]?.[y]), c.id)
    }
  }
})

// Earlier observations that a reader can reach by stepping back on the same layer.
const earlier: Record<string, string | string[]> = {
  'venezuela-liquids': ['2016', '2020'],
  'china-gdp': '2016',
  'guyana-crude': '2020',
  'us-crude-price': '2020',
  'us-defense': '2016',
  'myanmar-conflicts': '2024',
  'sudan-displacement': '2023',
  'chad-ethiopia-asylum': '2022',
  'vietnam-exports': '2016',
  'argentina-growth': '2024',
  'kenya-power': '2016',
  'vietnam-solar': '2020',
  'brazil-forest': '2016',
  'argentina-lithium': '2024',
}

// Check every printed number, including localized punctuation, signs and trailing decimals.
function figures(c: FeedCard, locale: string) {
  const key = new URLSearchParams(c.hash.slice(1)).get('topic')
  assert.ok(key)
  const t = topics[key]
  const fmt = (n: number, digits: number) =>
    n.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
  if (t.id === 'routes') {
    // EIA Table 3, also used in the bundled Hormuz story. Map and flow vintages differ.
    const daily = 20.9
    return [c.year, '2025', fmt(daily, 1), fmt(daily * 7, 1)]
  }
  assert.ok(t.kind !== 'text')
  const number = (v: number) => {
    assert.ok(Number.isFinite(v), c.id)
    if (t.id === 'oil') return v === 0 ? '0' : fmt(v / 1000, 2)
    if (t.id === 'liquids-supply') return fmt(v / 1000, 2)
    if (t.id === 'oil-price') return fmt(v, 2)
    if (t.id === 'gdp') return fmt(v / 1e12, 2)
    if (t.id === 'population') return fmt(v / 1e6, 1)
    if (['coal-imports', 'coal-exports', 'us-military-outlays'].includes(key))
      return fmt(v / 1000, 1)
    if (t.unit === '%' || t.unit === 'TWh') return fmt(v, 1)
    return fmt(v, 0)
  }
  const row = (code: string, year: string) => {
    const name = byID.get(code)
    assert.ok(name)
    return t.rows[name][year]
  }
  const first = c.id.startsWith('field-') && c.countries.length === 1 ? t.years[0] : earlier[c.id]
  const years = [first ?? [], c.year].flat()
  // Original dollar amounts use a prefix; field exercises put USD after the reading.
  const prefix = !c.field && /\bUSD\b/.test(t.unit) ? 'US$' : ''
  const tokens = years.flatMap((year) => [
    year,
    ...c.countries.map((code) => prefix + number(row(code, year))),
  ])
  if (c.story === '#story=nickel') tokens.push(number(t.world[c.year]))
  if (c.story === '#story=population') {
    assert.ok(row('IND', '2020') < row('CHN', '2020') && row('IND', '2021') > row('CHN', '2021'))
    tokens.push('2020')
  }
  if (t.source.includes('Findex')) tokens.push('15')
  // The English import note gives the GDP parity threshold after the observations.
  if (c.field && t.id === 'imports' && locale === 'en-US') tokens.push('100')
  if (t.id === 'wars') tokens.push(fmt(1000, 0))
  if (c.id === 'cambodia-border') tokens.push(number(t.world[c.year]))
  return tokens
}

function checkFigures(c: FeedCard) {
  // Keep signs on either side of US$ in the same token, including intervening spaces.
  // The field timelines use → as a separator, not a sign.
  const signedNumber =
    /(?:(?:US\$|(?!→)[\p{Dash}\p{Sm}\p{So}\p{Sk}])[\s\p{Cf}\uFE0F]*)*\d+(?:[.,]\d+)*/gu
  for (const [i, locale] of ['en-US', 'id-ID'].entries()) {
    const printed = c.insight[i].match(signedNumber) ?? []
    const expected = figures(c, locale)
    const label = `${c.id} ${locale}`
    // The Findex age qualifier can move in translation; still count it in the full token check.
    const withoutAge = (n: string) => !(n === '15' && c.source.includes('Findex'))
    const readings = (items: string[]) => items.filter((n) => withoutAge(n) && !/^20\d{2}$/.test(n))
    assert.deepEqual(readings(printed), readings(expected), label)
    if (c.id.startsWith('field-')) assert.deepEqual(printed, expected, label)
    if (earlier[c.id]) {
      // Each year may lead or follow its own set of country readings, not a neighboring set.
      const observations = printed.filter(withoutAge)
      const width = 1 + c.countries.length
      for (const [j, year] of [earlier[c.id], c.year].flat().entries()) {
        const group = observations.slice(j * width, (j + 1) * width)
        assert.ok(group.includes(year), label)
      }
    }
    // The previous population leader and the passage map have dates but no printed readings.
    if (c.story === '#story=population') assert.equal(printed[0], '2020', label)
    if (c.story === '#story=hormuz') {
      assert.ok(printed.slice(0, 2).includes('2025'), label)
      assert.equal(printed.at(-1), c.year, label)
    }
    if (c.id === 'brazil-forest')
      assert.deepEqual(
        printed.filter((v) => /^20\d{2}$/.test(v)),
        ['2016', '2024'],
        label,
      )
    assert.deepEqual(printed.sort(), expected.sort(), label)
  }
}

test('all bilingual figures reconcile with the cited rows at display precision', () => {
  cards.forEach(checkFigures)
})

test('imports above 100% of GDP do not by themselves establish a trade deficit', () => {
  const { imports, exports } = topics
  assert.ok(imports.kind !== 'text' && exports.kind !== 'text')
  const ireland = imports.rows.Ireland['2025']
  assert.ok(ireland > 100 && exports.rows.Ireland['2025'] > ireland)
  const exercises = cards.filter((c) => c.id.startsWith('field-imports-'))
  assert.equal(exercises.length, 8)
  for (const c of exercises) {
    assert.match(c.insight[0], /import-to-GDP ratio above 100% does not establish a trade deficit/)
    assert.match(c.insight[1], /melebihi PDB tanpa berarti terjadi defisit/)
  }
})

for (const card of cards.filter((c) => !c.id.startsWith('field-'))) {
  for (const [i, locale] of ['en-US', 'id-ID'].entries()) {
    const text = card.insight[i]
    const years = [...new Set(text.match(/\b20\d{2}\b/g))]
    for (const [j, a] of years.entries()) {
      for (const b of years.slice(j + 1)) {
        const label = `${card.id} ${locale}`
        test(`${label} rejects swapping ${a} and ${b} alone`, () => {
          const insight: [string, string] = [...card.insight]
          insight[i] = text.replace(a, 'SWAP').replace(b, a).replace('SWAP', b)
          assert.notEqual(insight[i], text)
          assert.throws(() => checkFigures({ ...card, insight }), {
            code: 'ERR_ASSERTION',
            message: new RegExp(`^${label}\\b`),
          })
        })
      }
    }
  }
}

const unsupportedSigns = ['−', '-', '- ', '−\u202f', '–', '‑', '﹣', '－', '➖', '±', '+']

for (const [i, locale] of ['en-US', 'id-ID'].entries()) {
  test(`argentina-growth ${locale} rejects changed or unsupported signs`, () => {
    const card = cards.find((c) => c.id === 'argentina-growth')
    assert.ok(card)
    const positive = i ? '4,5%' : '4.5%'
    const negative = i ? '-1,4%' : '-1.4%'
    const reject = (from: string, to: string) => {
      const insight: [string, string] = [...card.insight]
      insight[i] = insight[i].replace(from, to)
      assert.notEqual(insight[i], card.insight[i])
      assert.throws(
        () => checkFigures({ ...card, insight }),
        { code: 'ERR_ASSERTION', message: new RegExp(`^${card.id} ${locale}\\b`) },
        `${card.id} ${locale}: ${from} → ${to}`,
      )
    }
    for (const sign of unsupportedSigns) reject(positive, sign + positive)
    for (const sign of ['', '+', '−', '- ', '--']) reject(negative, sign + negative.slice(1))
  })
}

for (const [i, locale] of ['en-US', 'id-ID'].entries()) {
  for (const card of cards) {
    const text = card.insight[i]
    for (const { index, 0: amount } of text.matchAll(/US\$\d+(?:[.,]\d+)*/g)) {
      const label = `${card.id} ${locale}`
      test(`${label} checks signs on both sides of the prefix in ${amount}`, () => {
        checkFigures(card)
        const digits = amount.slice(3)
        for (const sign of unsupportedSigns) {
          for (const changed of [
            sign + amount,
            `US$${sign}${digits}`,
            `${sign}US$ ${digits}`,
            `US$ ${sign}${digits}`,
          ]) {
            const insight: [string, string] = [...card.insight]
            insight[i] = text.slice(0, index) + changed + text.slice(index + amount.length)
            assert.notEqual(insight[i], text)
            assert.throws(
              () => checkFigures({ ...card, insight }),
              { code: 'ERR_ASSERTION', message: new RegExp(`^${label}\\b`) },
              `${label}: ${amount} → ${changed}`,
            )
          }
        }
      })
    }
  }
}

test('a year can precede or follow its reading but cannot move into another observation', () => {
  const card = cards.find((c) => c.id === 'argentina-growth')
  assert.ok(card)
  const check = (text: string) => checkFigures({ ...card, insight: [text, card.insight[1]] })
  check('In 2024, growth was -1.4%. It reached 4.5% in 2025.')
  assert.throws(() => check('In 2024 and 2025, growth was -1.4%. It reached 4.5%.'), {
    code: 'ERR_ASSERTION',
    message: /^argentina-growth en-US\b/,
  })
})

test('swapping the dates alone breaks the forest comparison', () => {
  const item = cards.find((c) => c.id === 'brazil-forest')
  assert.ok(item)
  const swapped = item.insight[0]
    .replace('2016', 'old')
    .replace('2024', '2016')
    .replace('old', '2024')
  assert.throws(
    () => checkFigures({ ...item, insight: [swapped, item.insight[1]] }),
    /brazil-forest en-US/,
  )
})

test('the same two figures in reverse order fail the editorial check', () => {
  const pair = cards.find((c) => c.id === 'philippines-nickel')
  assert.ok(pair)
  const reversed = pair.insight[0]
    .replace('270,000', 'swap')
    .replace('45,000', '270,000')
    .replace('swap', '45,000')
  assert.throws(
    () => checkFigures({ ...pair, insight: [reversed, pair.insight[1]] }),
    /philippines-nickel en-US/,
  )
})
