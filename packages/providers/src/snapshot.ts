import { check } from './validation.ts'
import { createHash } from 'node:crypto'

export type Provider<T, Query = void> = (query: Query) => Promise<Snapshot<T>>

interface Source {
  provider: 'usgs' | 'world-bank' | 'gov-uk'
  url: string
  attribution: string
}

export interface Snapshot<T> {
  provenance: Source & { sourceAt: string; fetchedAt: string; sha256: string }
  status: 'fresh' | 'stale'
  expiresAt: string
  records: T[]
}

export function snapshot<T>(
  source: Source,
  timestamp: number,
  ttl: number,
  records: T[],
): Snapshot<T> {
  const now = Date.now()
  check(timestamp <= now)
  const sourceAt = new Date(timestamp).toISOString()
  const sha256 = createHash('sha256')
    .update(JSON.stringify([source.url, sourceAt, records]))
    .digest('hex')
  return {
    provenance: { ...source, sourceAt, fetchedAt: new Date(now).toISOString(), sha256 },
    status: now < timestamp + ttl ? 'fresh' : 'stale',
    expiresAt: new Date(timestamp + ttl).toISOString(),
    records,
  }
}
