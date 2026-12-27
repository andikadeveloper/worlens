import { setTimeout as sleep } from 'node:timers/promises'
import { control, database, publish } from '@worlens/database'
import { refreshSeconds } from '@worlens/contracts'
import { snapshot } from './snapshot.ts'
import { feedJobs, watchFeeds } from './feeds.ts'
import { watchIndicators } from './indicators.ts'

const mode = process.argv[2] ?? 'watch'
if (!['watch', 'once', 'rollback', 'resume'].includes(mode))
  throw Error('Use watch, once, rollback or resume')
const pool = database('writer')
const stop = new AbortController()
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => stop.abort())
const feeds = mode === 'watch' ? watchFeeds(pool, feedJobs(process.env), stop.signal) : undefined
const indicators = watchIndicators(mode, process.env, stop.signal)
try {
  do {
    const start = Date.now()
    let retry = false
    try {
      let result: string
      if (mode === 'rollback' || mode === 'resume') {
        await control(pool, mode)
        result = mode
      } else result = await publish(pool, snapshot)
      console.log(JSON.stringify({ event: 'refresh', result, ms: Date.now() - start }))
      if (mode === 'once' && (result === 'paused' || result === 'busy')) process.exitCode = 1
    } catch (error) {
      retry = true
      // Do not log inputs, SQL, file paths or credentials.
      const category =
        error instanceof Error && error.name === 'ZodError' ? 'validation' : 'refresh'
      console.error(JSON.stringify({ event: 'refresh_failed', category, ms: Date.now() - start }))
      if (mode !== 'watch') process.exitCode = 1
    }
    if (mode !== 'watch') break
    await sleep((retry ? 60 : refreshSeconds) * 1000, undefined, { signal: stop.signal }).catch(
      (error) => {
        if (!stop.signal.aborted) throw error
      },
    )
  } while (!stop.signal.aborted)
} finally {
  stop.abort()
  await Promise.all([feeds, indicators])
  await pool.end()
}
