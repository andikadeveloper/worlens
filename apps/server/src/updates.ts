import { createHash } from 'node:crypto'
import { constants } from 'node:fs'
import { open } from 'node:fs/promises'
import { join } from 'node:path'
import { parsePublication } from '../../../packages/contracts/src/publication.ts'
import {
  channels,
  readIndicatorPublication,
  readUpdate,
  readUpdateResponse,
  type GrantedMedia,
  type Media,
} from '../../../packages/domain/src/updates.ts'

const missing = { status: 404, body: { error: 'not_found' } }
const limit = 1024 * 1024
// The mounts themselves are operator-controlled directories. Open only allowlisted
// leaf names and read one bounded regular file from the same descriptor as stat.
export async function bounded(root: string, leaf: string) {
  const file = await open(
    join(root, leaf),
    constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
  )
  try {
    const info = await file.stat()
    if (!info.isFile() || info.size > limit) throw Error('Invalid publication')
    const data = Buffer.alloc(info.size + 1)
    let used = 0
    while (used < data.length) {
      const { bytesRead } = await file.read(data, used, data.length - used, null)
      if (!bytesRead) break
      used += bytesRead
    }
    if (used !== info.size) throw Error('Publication changed')
    return data.subarray(0, used)
  } finally {
    await file.close()
  }
}

// Bind every approved field (including the original expiry) before a role
// shortens the deadline. Reordering keys in the manifest is not a new grant.
function withGrant(row: Media): GrantedMedia {
  const approval = JSON.stringify(row, Object.keys(row).sort())
  return { ...row, grant: createHash('sha256').update(approval).digest('hex') }
}

export function updateApi(
  places: ReadonlySet<string>,
  env: NodeJS.ProcessEnv,
  root = '/data/updates',
  indicators = '/var/lib/worlens-indicators',
  clock = Date.now,
) {
  let active = 0
  async function load(channel: (typeof channels)[number]) {
    const data = await bounded(channel === 'indicators' ? indicators : root, channel + '.json')
    const input = parsePublication(data)
    if (channel === 'indicators') return readIndicatorPublication(input, places, clock())
    return readUpdate(channel, input, places, clock())
  }
  async function eligible(items: GrantedMedia[]) {
    if (!items.some((row) => row.person !== null)) return items
    const roles = await load('leadership').catch(() => null)
    const ends = new Map<string, string>()
    if (roles?.channel === 'leadership')
      for (const role of roles.items) {
        const key = role.country + role.person
        if ((ends.get(key) ?? '') < role.expiresAt) ends.set(key, role.expiresAt)
      }
    return items.flatMap((row) => {
      if (row.person === null) return [row]
      const end = ends.get(row.country + row.person)
      if (!end || end <= row.verifiedAt) return []
      return [end < row.expiresAt ? { ...row, expiresAt: end } : row]
    })
  }
  return async function updates(raw: string): Promise<{ status: number; body: unknown }> {
    const match = /^\/api\/live\/v1\/updates\/([a-z]+)(?:\/([0-9a-f]{64}))?$/.exec(raw)
    const channel = channels.find((key) => key === match?.[1]),
      grant = match?.[2]
    if (!channel || (grant && channel !== 'media')) return missing
    if (channel === 'indicators' ? !env.WL_INDICATOR_COUNTRIES : env.WL_ENABLE_UPDATES !== '1')
      return missing
    if (active >= 8) return { status: 429, body: { error: 'busy' } }
    active++
    try {
      const data = await load(channel)
      if (data.channel === 'indicators') {
        const allowed = new Set(env.WL_INDICATOR_COUNTRIES?.split(','))
        data.items = data.items.filter((row) => allowed.has(row.country))
      }
      if (data.channel === 'media') {
        const items = await eligible(data.items.map(withGrant))
        if (grant) {
          const row = items.find((row) => row.grant === grant)
          if (!row) return missing
          const bytes = await bounded(root, row.sha256 + '.jpg')
          if (
            bytes.readUInt16BE() !== 0xffd8 ||
            bytes.readUInt16BE(bytes.length - 2) !== 0xffd9 ||
            createHash('sha256').update(bytes).digest('hex') !== row.sha256
          )
            throw Error('Unverified image')
          if (Date.parse(row.expiresAt) <= clock()) return missing
          return { status: 200, body: { jpeg: bytes.toString('base64'), expiresAt: row.expiresAt } }
        }
        return {
          status: 200,
          body: readUpdateResponse(channel, { ...data, items }, places, clock()),
        }
      }
      return { status: 200, body: readUpdate(channel, data, places, clock()) }
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return missing
      return { status: 503, body: { error: 'unavailable' } }
    } finally {
      active--
    }
  }
}
