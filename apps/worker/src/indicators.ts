import { randomUUID } from 'node:crypto'
import { constants } from 'node:fs'
import { open, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { fetchIndicator } from '@worlens/providers'
import { z } from 'zod'
import { parsePublication } from '../../../packages/contracts/src/publication.ts'
import {
  day,
  indicatorSeries,
  maxIndicatorCountries,
  readIndicatorPublication,
  type Indicator,
} from '../../../packages/domain/src/updates.ts'

const files = {
  evidence: fileURLToPath(new URL('../../../out/evidence/v1.json', import.meta.url)),
  directory: '/var/lib/worlens-indicators',
}
const limit = 1024 * 1024
const evidence = z.object({
  version: z.literal(1),
  historical: z.literal(true),
  places: z.array(z.object({ code: z.string().regex(/^[A-Z]{3}$/) })).length(239),
})

export async function bounded(path: string, max: number) {
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
  try {
    const info = await file.stat()
    if (!info.isFile() || info.size > max) throw Error('Invalid file')
    const bytes = Buffer.alloc(info.size + 1)
    const { bytesRead } = await file.read(bytes)
    if (bytesRead !== info.size) throw Error('Incomplete file')
    return bytes.subarray(0, bytesRead)
  } finally {
    await file.close()
  }
}

async function previous(path: string, places: Set<string>) {
  let raw: unknown
  try {
    raw = parsePublication(await bounded(path, limit))
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return []
    throw error
  }
  return readIndicatorPublication(raw, places).items
}

function checkProgress(items: Indicator[], prior: Indicator[]) {
  const release = items[0].sourceAt
  for (const old of prior) {
    if (old.sourceAt > release) throw Error('Older release')
    const row = items.find((r) => r.country === old.country && r.indicator === old.indicator)
    if (!row) continue // The operator may have changed the selection.
    if (
      row.year < old.year ||
      (old.sourceAt === release &&
        (row.year !== old.year || row.value !== old.value || row.status !== old.status))
    )
      throw Error('Regression or unversioned change')
  }
}

async function select(selection: string, path: string) {
  const countries = selection.split(',')
  const bytes = await bounded(path, 4 * limit)
  const bundle = evidence.parse(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)))
  const places = new Set(bundle.places.map((p) => p.code))
  if (
    places.size !== bundle.places.length ||
    countries.length > maxIndicatorCountries ||
    new Set(countries).size !== countries.length ||
    countries.some((code) => !places.has(code) || code === 'ALL' || code === 'WLD')
  )
    throw Error('Invalid selection')

  return { countries, places }
}

async function collect(countries: string[], signal: AbortSignal) {
  const items: Indicator[] = []
  for (const country of countries) {
    for (const indicator of indicatorSeries) {
      signal.throwIfAborted()
      const { records, provenance, expiresAt, status } = await fetchIndicator({
        country,
        indicator,
      })
      const row = records.find((r) => r.value !== null)
      if (status !== 'fresh' || !row || row.value === null) throw Error('Missing reading')
      items.push({
        country,
        indicator,
        year: row.year,
        value: row.value,
        status: row.observationStatus,
        source: 'World Bank · World Development Indicators',
        url: provenance.url,
        terms: 'https://www.worldbank.org/ext/en/legal/terms-conditions/datasets',
        credit:
          provenance.attribution +
          ' CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Worlens selected, ordered and reformatted observations.',
        sourceAt: provenance.sourceAt,
        expiresAt,
      })
    }
  }
  return items
}

async function refresh(selection: string, paths: typeof files, signal: AbortSignal) {
  const { countries, places } = await select(selection, paths.evidence)
  const target = join(paths.directory, 'indicators.json')
  const prior = await previous(target, places)
  const items = await collect(countries, signal)
  signal.throwIfAborted()
  const edition = { version: 1, channel: 'indicators', checkedAt: new Date().toISOString(), items }
  const bytes = Buffer.from(JSON.stringify(edition))
  if (bytes.length > limit) throw Error('Oversized edition')
  const temp = join(paths.directory, `${randomUUID()}.tmp`)
  const file = await open(temp, 'wx', 0o640)
  try {
    try {
      await file.writeFile(bytes)
    } finally {
      await file.close()
    }
    const staged = readIndicatorPublication(parsePublication(await bounded(temp, limit)), places)
    if (
      staged.items.length !== items.length ||
      staged.items.some((row) => Date.parse(row.expiresAt) <= Date.now())
    )
      throw Error('Incomplete or expired during refresh')
    checkProgress(staged.items, prior)
    signal.throwIfAborted()
    await rename(temp, target)
  } catch (error) {
    await rm(temp, { force: true })
    throw error
  }
}

export async function watchIndicators(
  mode: string,
  env: NodeJS.ProcessEnv,
  signal: AbortSignal,
  paths = files,
  wait = (ms: number) => sleep(ms, undefined, { signal }),
) {
  const selection = env.WL_INDICATOR_COUNTRIES
  if (mode !== 'watch' || !selection) return
  while (!signal.aborted) {
    try {
      await refresh(selection, paths, signal)
      console.log(JSON.stringify({ event: 'indicators', result: 'published' }))
    } catch {
      if (signal.aborted) return
      console.log(JSON.stringify({ event: 'indicators', result: 'failed' }))
    }
    await wait(day).catch((error) => {
      if (!signal.aborted) throw error
    })
  }
}
