import { randomUUID } from 'node:crypto'
import { writeFile, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { fetchNews, fetchEarthquakes, fetchIndicator } from '@worlens/providers'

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

export function feedJobs(env: NodeJS.ProcessEnv, directory = '/var/lib/worlens-indicators') {
  const jobs: ReturnType<typeof job>[] = []
  if (env.WL_ENABLE_GDELT === '1')
    jobs.push({
      name: 'gdelt',
      interval: 15 * 60_000,
      async run() {
        const temp = join(directory, randomUUID() + '.tmp')
        try {
          const edition = await fetchNews()
          await writeFile(temp, JSON.stringify(edition), { flag: 'wx', mode: 0o640 })
          await rename(temp, join(directory, 'news.json'))
          return 'published'
        } catch {
          await rm(temp, { force: true }).catch(() => {})
          return 'failed'
        }
      },
    })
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
      let failures = 0
      while (!signal.aborted) {
        const result = await job.run(pool)
        console.log(JSON.stringify({ event: 'feed', provider: job.name, result }))
        failures = job.name === 'gdelt' && result === 'failed' ? Math.min(3, failures + 1) : 0
        await sleep(job.interval * 2 ** Math.max(0, failures - 1), undefined, { signal }).catch(
          (error) => {
            if (!signal.aborted) throw error
          },
        )
      }
    }),
  )
}
