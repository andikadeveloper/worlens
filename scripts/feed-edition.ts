import { createHash } from 'node:crypto'
import { fstatSync, readFileSync, writeFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { z } from 'zod'
import type { FeedCard } from '../packages/atlas/src/feed-catalog.ts'
import { parsePublication } from '../packages/contracts/src/publication.ts'
import type { Catalog } from '../packages/domain/src/index.ts'

// Same reviewed bytes as scripts/check-source.mjs. A new vintage needs a rights review.
const wdi = 'fc71574dde20043aead1c7780c37dfd8f0496589ea78c126d8ec04feb024a915'
const digest = (data: string | Buffer) => createHash('sha256').update(data).digest('hex')

async function loadRegistry() {
  // Static imports would fail before the CLI can refuse a missing or malformed pack.
  const { demo } = await import('../atlas/demo.mjs')
  const { cards } = await import('../packages/atlas/src/feed-catalog.ts')
  const { default: indicators } = await import('../atlas/wdi.json', { with: { type: 'json' } })
  // demo() uses the cached JSON module, which can predate the file read here.
  const bytes = readFileSync(new URL('../atlas/wdi.json', import.meta.url))
  if (digest(bytes) !== wdi || !isDeepStrictEqual(indicators, JSON.parse(bytes.toString('utf8'))))
    throw Error('Unreviewed WDI pack')
  const [, , profiles, catalog] = demo()
  // Keep later changes to the shared module out of drafts and reviews.
  const topics: Catalog = structuredClone(catalog)
  const places: Record<string, { code: string }> = profiles
  return { topics, places, cards }
}

function decimal(value: number, locale: string) {
  return value.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

type Copy = Pick<FeedCard, 'format' | 'level' | 'topics' | 'regions' | 'title' | 'insight'>

// The English name is also the exact registry row key. Never infer a region from a coordinate.
const names = new Map<string, [string, string, string]>([
  ['IDN', ['Indonesia', 'Indonesia', 'southeast-asia']],
  ['PHL', ['Philippines', 'Filipina', 'southeast-asia']],
  ['JPN', ['Japan', 'Jepang', 'east-asia']],
  ['ARG', ['Argentina', 'Argentina', 'latin-america']],
  ['SYR', ['Syria', 'Suriah', 'middle-east']],
  ['IND', ['India', 'India', 'south-asia']],
  ['DEU', ['Germany', 'Jerman', 'europe']],
  ['NGA', ['Nigeria', 'Nigeria', 'africa']],
])

const supported = ['population', 'gdp-growth']

function scan(year: string, queued: readonly string[]) {
  return supported.flatMap((topic) =>
    Array.from(names.keys(), (country) => {
      const result = draft(topic, country, year, queued)
      return {
        topic,
        country,
        year,
        status: result.status === 'held' ? result.reason : result.status,
      }
    }),
  )
}

export function draft(
  topic: string,
  country: string,
  year: string,
  queued: readonly string[] = [],
) {
  const { topics, places, cards } = registry
  const t = topics[topic]
  const namesForPlace = names.get(country)
  const population = topic === 'population'
  if (!supported.includes(topic) || !namesForPlace || !t || t.kind || !t.years.includes(year))
    throw Error('Unsupported selection')
  const [place, local, region] = namesForPlace
  const { code, unit, source, url, credit, terms, scope, definition } = t
  if (
    places[place]?.code !== country ||
    code !== (population ? 'SP.POP.TOTL' : 'NY.GDP.MKTP.KD.ZG') ||
    unit !== (population ? 'people' : '%') ||
    url !== `https://data.worldbank.org/indicator/${code}`
  )
    throw Error('Unexpected public series')
  const earlier = String(Number(year) - 1)
  const row = t.rows[place]
  const a = row?.[earlier],
    b = row?.[year]
  if (!t.years.includes(earlier) || !Number.isFinite(a) || !Number.isFinite(b))
    return { status: 'held', reason: 'insufficient' } as const
  if (
    Math.abs(b - a) < (population ? 500_000 : 1) ||
    (!population && [a, b].some((v) => v !== 0 && Math.abs(v) < 0.05))
  )
    return { status: 'held', reason: 'minor' } as const
  const evidence = {
    wdi,
    place,
    code,
    unit,
    source,
    url,
    credit,
    terms,
    scope,
    definition,
    observations: [
      [earlier, a],
      [year, b],
    ],
  }
  const en = country === 'PHL' ? 'the Philippines' : place
  const up = b > a
  const copy: Copy = {
    format: 'history',
    level: population ? 'beginner' : 'intermediate',
    topics: [population ? 'population' : 'economy', 'history'],
    regions: [region],
    title: population
      ? [
          `Did the population of ${en} rise or fall in ${year}?`,
          `Jumlah penduduk ${local} naik atau turun pada ${year}?`,
        ]
      : [
          `Did real GDP growth in ${en} rise or fall in ${year}?`,
          `Apakah laju pertumbuhan PDB riil ${local} naik atau turun pada ${year}?`,
        ],
    insight: population
      ? [
          `The estimated midyear population of ${en} ${up ? 'rose' : 'fell'}. In ${earlier} it was ${decimal(a / 1e6, 'en-US')} million; in ${year} it was ${decimal(b / 1e6, 'en-US')} million. These figures count residents, not just citizens.`,
          `Estimasi jumlah penduduk ${local} pada pertengahan tahun ${up ? 'naik' : 'turun'}. Pada ${earlier} jumlahnya ${decimal(a / 1e6, 'id-ID')} juta jiwa dan pada ${year} mencapai ${decimal(b / 1e6, 'id-ID')} juta jiwa. Angka ini mencakup semua penduduk, bukan hanya warga negara.`,
        ]
      : [
          `Real GDP growth in ${en} ${up ? 'rose' : 'fell'}. In ${earlier} it was ${decimal(a, 'en-US')}%; in ${year} it was ${decimal(b, 'en-US')}%. This measures the annual change in output at constant prices.`,
          `Laju pertumbuhan PDB riil ${local} ${up ? 'naik' : 'turun'}. Pada ${earlier} angkanya ${decimal(a, 'id-ID')}% dan pada ${year} sebesar ${decimal(b, 'id-ID')}%. Ini mengukur perubahan tahunan nilai produksi atas dasar harga konstan.`,
        ],
  }
  const id = `${topic}-${country.toLowerCase()}-${year}`
  const hash = `#topic=${topic}&year=${year}&country=${country}`
  if (
    queued.includes(id) ||
    cards.some(
      (c) =>
        c.id === id ||
        c.hash === hash ||
        [0, 1].some((i) => c.title[i] === copy.title[i] || c.insight[i] === copy.insight[i]),
    )
  )
    return { status: 'held', reason: 'duplicate' } as const
  const pending = { status: 'pending', id, topic, country, year, hash, evidence, copy } as const
  return { ...pending, sha256: digest(JSON.stringify(pending)) }
}

const decision = z.tuple([
  z.literal('--approve'),
  z.string().regex(/^[a-f0-9]{64}$/),
  z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{1,39}$/),
  z.iso.date(),
])

export function review(input: unknown, args: readonly string[], queued: readonly string[] = []) {
  const [, sha256, editor, day] = decision.parse(args)
  if (day < '2026-12-26' || day > new Date().toISOString().slice(0, 10))
    throw Error('Invalid review date')
  // The submission selects rows but supplies no facts, text or links to the patch.
  const { topic, country, year } = z
    .object({ topic: z.string(), country: z.string(), year: z.string() })
    .parse(input)
  const fresh = draft(topic, country, year, queued)
  if (fresh.status !== 'pending' || sha256 !== fresh.sha256 || !isDeepStrictEqual(fresh, input))
    throw Error('Draft unavailable or changed')
  const { id, hash, evidence, copy } = fresh
  const addition: FeedCard = {
    id,
    ...copy,
    countries: [country],
    year,
    hash,
    source: evidence.source,
    url: evidence.url,
  }
  return { review: { sha256, editor, day }, addition, earlier: { [id]: String(Number(year) - 1) } }
}

async function readDraft() {
  if (process.stdin.isTTY) throw Error('Expected draft on stdin')
  const chunks: Buffer[] = []
  let bytes = 0
  for await (const chunk of process.stdin) {
    bytes += chunk.length
    if (bytes > 16384) throw Error('Oversized draft')
    chunks.push(chunk)
  }
  return parsePublication(Buffer.concat(chunks))
}

function refuse() {
  console.error('Feed edition refused. See docs/feed-edition.md.')
  process.exitCode = 2
}

function output(value: unknown) {
  const json = JSON.stringify(value, null, 2) + '\n'
  // Retry short file writes, but let Node drain pipes asynchronously.
  if (fstatSync(1).isFile()) writeFileSync(1, json)
  else process.stdout.once('error', refuse).write(json)
}

let registry: Awaited<ReturnType<typeof loadRegistry>>
try {
  registry = await loadRegistry()
  if (import.meta.main) {
    const [mode, ...rest] = process.argv.slice(2)
    const split = rest.indexOf('--queued')
    const args = split === -1 ? rest : rest.slice(0, split)
    const queued =
      split === -1
        ? []
        : z
            .array(
              z
                .string()
                .max(64)
                .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
            )
            .min(1)
            .max(256)
            .parse(rest.slice(split + 1))
    if (mode === 'scan' && args.length === 1) {
      output(scan(args[0], queued))
    } else if (mode === 'draft' && args.length === 3) {
      const result = draft(args[0], args[1], args[2], queued)
      if (result.status === 'held') process.exitCode = 1
      output(result)
    } else if (mode === 'patch' && args.length === 4) {
      output(review(await readDraft(), args, queued))
    } else throw Error('Invalid command')
  }
} catch (error) {
  if (!import.meta.main) throw error
  refuse()
}
