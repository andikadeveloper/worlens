import { randomUUID } from 'node:crypto'
import { writeFile, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { headline, readBulletin, type Bulletin } from '../../../packages/domain/src/news.ts'
import { bounded } from './indicators.ts'
import { ProviderError, fetchNews, fetchEarthquakes, fetchIndicator } from '@worlens/providers'

type Writer = {
  query(sql: string, values: string[]): Promise<{ rows: { outcome: string }[] }>
}

async function earthquakes() {
  const data = await fetchEarthquakes()
  const rows = data.records.map(
    ({
      id,
      magnitude,
      magnitudeType,
      occurredAt,
      updatedAt,
      latitude,
      longitude,
      depthKm,
      review,
    }) => ({
      id,
      magnitude,
      magnitudeType,
      occurredAt,
      updatedAt,
      latitude,
      longitude,
      depthKm,
      review,
    }),
  )
  return { ...data, rows }
}
async function population() {
  const data = await fetchIndicator({ country: 'IDN', indicator: 'SP.POP.TOTL' })
  const rows = data.records
    .filter((row) => row.value !== null)
    .map(({ year, value, observationStatus }) => ({ year, value, observationStatus }))
  return { ...data, rows }
}

function job(name: string, interval: number, load: typeof population | typeof earthquakes) {
  return {
    name,
    interval,
    async run(pool: Writer) {
      try {
        const { provenance: p, expiresAt, rows, status } = await load()
        if (
          p.provider !== name ||
          status !== 'fresh' ||
          !(Date.now() < Date.parse(expiresAt)) ||
          (name === 'world-bank' && !rows.length)
        )
          return 'failed'
        const result = await pool.query(
          'SELECT feeds.publish($1,$2,$3,$4,$5,$6,$7,$8) AS outcome',
          [
            name,
            p.url,
            p.attribution,
            p.sourceAt,
            p.fetchedAt,
            expiresAt,
            p.sha256,
            JSON.stringify(rows),
          ],
        )
        return result.rows[0].outcome
      } catch {
        return 'failed'
      }
    },
  }
}

async function previousNews(path: string) {
  try {
    return readBulletin(JSON.parse((await bounded(path, 1024 * 1024)).toString('utf8')))
  } catch {
    // A missing or unreadable edition needs a full download, never a 304.
    return undefined
  }
}

function mergeNews(current: Bulletin, previous?: Bulletin): Bulletin {
  const { fetchedAt, items } = current
  if (previous && previous.fetchedAt > fetchedAt) throw Error('Older news edition')
  const at = Date.parse(fetchedAt)
  const byUrl = new Map(items.map((item) => [item.url, item]))
  for (const item of previous?.items ?? []) {
    if (!byUrl.has(item.url) && headline(item, at)) byUrl.set(item.url, item)
  }
  return {
    fetchedAt,
    items: [...byUrl.values()].sort((a, b) => b.seenAt.localeCompare(a.seenAt)).slice(0, 75),
  }
}

function newsJob(directory: string) {
  const path = join(directory, 'news.json')
  let published: string | undefined
  let etag: string | undefined
  let failures = 0
  const minute = 60000
  const news = {
    name: 'gdelt',
    interval: minute,
    async run() {
      const temp = join(directory, randomUUID() + '.tmp')
      try {
        const previous = await previousNews(path)
        const current = await fetchNews(
          previous && previous.fetchedAt === published ? etag : undefined,
        )
        let outcome = 'unchanged'
        if (current) {
          const edition = mergeNews(current, previous)
          const content = JSON.stringify(edition)
          if (content !== JSON.stringify(previous)) {
            await writeFile(temp, content, { flag: 'wx', mode: 0o640 })
            await rename(temp, path)
            outcome = 'published'
          }
          published = current.fetchedAt
          etag = current.etag
        }
        news.interval = minute
        failures = 0
        return outcome
      } catch (error) {
        const retry = error instanceof ProviderError ? error.retryAfterMs : undefined
        news.interval = Math.max(retry ?? 0, minute * Math.min(60, 2 ** failures))
        failures = Math.min(6, failures + 1)
        await rm(temp, { force: true }).catch(() => {})
        return 'failed'
      }
    },
  }
  return news
}

export function feedJobs(env: NodeJS.ProcessEnv, directory = '/var/lib/worlens-indicators') {
  const jobs: ReturnType<typeof job>[] = []
  if (env.WL_ENABLE_GDELT === '1') jobs.push(newsJob(directory))
  if (env.WL_ENABLE_USGS === '1') jobs.push(job('usgs', 5 * 60_000, earthquakes))
  if (env.WL_ENABLE_WDI === '1') jobs.push(job('world-bank', 86_400_000, population))
  return jobs
}

export async function watchFeeds(
  pool: Writer,
  jobs: ReturnType<typeof feedJobs>,
  signal: AbortSignal,
) {
  await Promise.all(
    jobs.map(async (job) => {
      while (!signal.aborted) {
        const result = await job.run(pool)
        console.log(JSON.stringify({ event: 'feed', provider: job.name, result }))
        await sleep(job.interval, undefined, { signal }).catch((error) => {
          if (!signal.aborted) throw error
        })
      }
    }),
  )
}
