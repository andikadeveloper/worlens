import { createHash } from 'node:crypto'
import { fstatSync, readFileSync, writeFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { z } from 'zod'
import { parsePublication } from '../packages/contracts/src/publication.ts'
import { day, readUpdate } from '../packages/domain/src/updates.ts'
import { plainText, rows } from '../packages/providers/src/validation.ts'

let places: Set<string>
const limit = 1024 * 1024
const digest = (data: Buffer | string) => createHash('sha256').update(data).digest('hex')
const packet = z.strictObject({ previous: z.unknown(), current: z.unknown() })

// Share the reporting adapter's input bounds, not its request-only data.
const metadata = z.object({ checkedAt: z.string(), items: rows(z.unknown(), 1024) })
const label = plainText.refine(
  (s) => s.trim() === s && /[\p{L}\p{N}]/u.test(s) && !/\p{Cf}/u.test(s),
)
const normalize = (s: string) => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/gu, ' ')

// A narrow canonical subset. Only the source reviewer can check the actual destination.
function direct(link: string) {
  const { href, hostname, pathname, port } = new URL(link)
  return (
    href === link &&
    !port &&
    link === `https://${hostname}${pathname}` &&
    hostname.length <= 253 &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(hostname) &&
    !/(^|\.)(gov\.uk|theconversation\.com|localhost|local|internal)$/.test(hostname) &&
    /^(?:\/[a-zA-Z0-9_~-][a-zA-Z0-9_.~-]*)+\/?$/.test(pathname)
  )
}

// Validate at the original check to keep every row for comparison, never for display.
function snapshot(value: unknown, now: number) {
  const { checkedAt, items } = metadata.parse(value)
  const checked = Date.parse(checkedAt)
  if (checked > now) throw Error('Future check')
  const data = readUpdate('brief', value, places, checked)
  if (data.channel !== 'brief' || items.length !== data.items.length)
    throw Error('Invalid snapshot')
  const seen = new Set<string>()
  for (const { event, url, terms, source, headline, credit } of data.items) {
    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(event) ||
      !direct(url) ||
      !direct(terms) ||
      ![source, headline, credit].every((s) => label.safeParse(s).success) ||
      ['gov.uk', 'the conversation'].includes(normalize(source))
    )
      throw Error('Invalid source')
    for (const key of [event, url, 'title:' + normalize(headline)]) {
      if (seen.has(key)) throw Error('Duplicate report')
      seen.add(key)
    }
  }
  return data
}

const decision = z.tuple([
  z.literal('--reviewed'),
  z.string(),
  z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{1,39}$/),
  z.iso.datetime({ precision: 3 }),
])

export function desk(bytes: Buffer, args: string[], now = Date.now()) {
  const [mode, flag, verified, ...review] = args
  if (bytes.length > limit || flag !== '--verified' || digest(bytes) !== verified)
    throw Error('Unverified input')
  const data = packet.parse(parsePublication(bytes))
  const current = snapshot(data.current, now)
  const previous =
    data.previous === null ? [] : snapshot(data.previous, Date.parse(current.checkedAt)).items
  const remaining = new Map(previous.map((row) => [row.event, row]))
  const links = new Map(previous.map((row) => [row.url, row.event]))
  const reports = current.items.map((row) => {
    const { event, url } = row
    const old = remaining.get(event)
    if (
      (links.has(url) && links.get(url) !== event) ||
      (old && (old.publishedAt !== row.publishedAt || old.expiresAt < row.expiresAt))
    )
      throw Error('Reassigned or renewed report')
    remaining.delete(event)
    const status = !old ? 'new' : isDeepStrictEqual(old, row) ? 'unchanged' : 'changed'
    return { event, status, expires: Date.parse(row.expiresAt) }
  })
  for (const { event, expiresAt } of remaining.values())
    reports.push({ event, status: 'withdrawn', expires: Date.parse(expiresAt) })
  function queueAt(clock: number) {
    const queue = reports.map(({ event, status, expires }) => ({
      event,
      status: expires <= clock ? 'expired' : status,
    }))
    const pending = { status: 'pending', verified, queue }
    return { ...pending, sha256: digest(JSON.stringify(pending)) }
  }
  const pending = queueAt(now)
  if (mode === 'queue' && !review.length) return pending
  if (mode === 'lesson' && review.length === 1) {
    const citation = current.items.find((item) => item.event === review[0])
    if (!citation || Date.parse(citation.expiresAt) <= now) throw Error('Unavailable report')
    const { country, kind, publishedAt } = citation
    const old = previous.find((item) => item.event === citation.event)
    if (
      old &&
      old.country === country &&
      old.kind === kind &&
      old.url === citation.url &&
      old.source === citation.source &&
      normalize(old.headline) === normalize(citation.headline)
    )
      throw Error('No story change')
    const date = publishedAt.slice(0, 10)
    const [en, id] = {
      report: ['Report', 'Laporan'],
      analysis: ['Analysis', 'Analisis'],
      alert: ['Alert', 'Peringatan'],
    }[kind]
    const lesson = {
      status: 'pending',
      queueDigest: pending.sha256,
      checkedAt: current.checkedAt,
      citation,
      profile: `#country=${country}&profile=1`,
      exercise: {
        en: {
          question: `Find ${country} on the globe. Is this a report, analysis or alert? Does its publication date tell us when the event happened?`,
          answer: `${en} · ${date} UTC. This is the publication date, not proof of the event date. The historical atlas gives context, not the exact location.`,
        },
        id: {
          question: `Temukan ${country} di globe. Apakah ini laporan, analisis, atau peringatan? Apakah tanggal terbit menunjukkan kapan peristiwa terjadi?`,
          answer: `${id} · ${date} UTC. Ini tanggal terbit, bukan bukti tanggal kejadian. Atlas historis memberi konteks, bukan lokasi persis kejadian.`,
        },
      },
    }
    return { ...lesson, sha256: digest(JSON.stringify(lesson)) }
  }
  if (mode !== 'proposal') throw Error('Invalid command')
  const [, reviewed, , at] = decision.parse(review)
  const reviewedAt = Date.parse(at)
  if (
    reviewed !== pending.sha256 ||
    at < current.checkedAt ||
    reviewedAt > now ||
    now >= Date.parse(current.checkedAt) + 7 * day ||
    reviewed !== queueAt(reviewedAt).sha256
  )
    throw Error('Invalid review')
  const proposal = readUpdate('brief', current, places, now)
  // An intentional full withdrawal is different from a check that found no live stories.
  if (!proposal.items.length && (current.items.length || !previous.length))
    throw Error('No current reports')
  return proposal
}

async function input() {
  if (process.stdin.isTTY) throw Error('Missing input')
  const chunks: Buffer[] = []
  let length = 0
  for await (const chunk of process.stdin) {
    length += chunk.length
    if (length > limit) throw Error('Oversized input')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

function refuse() {
  console.error('Feed desk refused. See docs/feed-desk.md.')
  process.exitCode = 2
}
try {
  // Use exactly the reviewed atlas place codes pinned in check-source.mjs.
  const bytes = readFileSync(new URL('../atlas/places.json', import.meta.url))
  if (digest(bytes) !== '92e3ef98b5fd3d5b5f058bbf4f35e9b796add50191398052e023a18bc5fab8f0')
    throw Error('Unreviewed place registry')
  const profiles: Record<string, unknown> = JSON.parse(bytes.toString('utf8'))
  places = new Set(Object.keys(profiles))
  if (import.meta.main) {
    const json = JSON.stringify(desk(await input(), process.argv.slice(2))) + '\n'
    // Retry short file writes, but let Node drain pipes asynchronously.
    if (fstatSync(1).isFile()) writeFileSync(1, json)
    else process.stdout.once('error', refuse).write(json)
  }
} catch (error) {
  if (!import.meta.main) throw error
  refuse()
}
