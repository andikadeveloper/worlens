// @ts-check
// Offline build only. Never accept a data path, user pack or an operator snapshot.
import { mkdirSync, lstatSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'
import { demo } from '../atlas/demo.mjs'

const text = z.string().min(1).max(4096)
const url = z
  .url({ protocol: /^https$/ })
  .max(1024)
  .refine((value) => {
    const parsed = new URL(value)
    return (
      /^https:\/\/[^/]/.test(value) && !/[\s\\]/.test(value) && !parsed.username && !parsed.password
    )
  })
const code = z.string().regex(/^[A-Z]{3}$/)
const sources = z.array(z.object({ label: text, url })).min(1)
const archive = z.object({
  region: text,
  terrain: text,
  ...Object.fromEntries(
    [
      'regionId',
      'terrainId',
      'why',
      'industries',
      'resources',
      'capital',
      'government',
      'relations',
      'developments',
    ]
      .flatMap((key) => (key.endsWith('Id') ? [key] : [key, key + 'Id']))
      .map((key) => [key, text.optional()]),
  ),
  sources,
  milestones: z.array(z.object({ year: text, text, textId: text.optional(), url })).min(1),
  appointments: z.array(z.object({ date: text, role: text, name: text, url })),
})
const place = z.object({ code, name: text, profile: z.object({ insight: text, sources }), archive })

const id = z.string().regex(/^[a-z][a-z0-9-]{0,63}$/)
const year = z.string().regex(/^\d{4}$/)
const series = z.record(year, z.number())
const track = z.object({
  code: text,
  years: z.array(z.int()),
  rows: z.record(code, z.array(z.number().nullable())),
})
const metadata = z.object({
  id,
  title: text,
  group: text,
  definition: text,
  unit: text,
  source: text,
  url,
})
const amount = z.int().positive()
const product = metadata.omit({ group: true }).extend({
  titleId: text,
  year: z.literal('2024'),
  unit: z.literal('USD'),
  terms: url,
  credit: text,
  edges: z.array(z.tuple([code, code, amount])),
  imports: z.record(code, amount),
  exports: z.record(code, amount),
})
const event = z.object({
  id: z.int().positive(),
  war: z.boolean(),
  issue: text,
  a: text,
  b: text,
  start: text,
  names: z.array(text).min(1),
})
const record = metadata.extend({ kind: z.literal('text'), years: z.array(text).min(1) })
const quake = z.object({
  text,
  notes: z.array(z.object({ title: text, text, url, source: text })).min(1),
})
const lat = z.number().min(-90).max(90),
  lng = z.number().min(-180).max(180)
const passage = z.object({
  id,
  title: text,
  lat,
  lng,
  path: z.array(z.tuple([lat, lng])),
  coasts: z.array(text),
  fact: text,
  impact: text,
  buffer: text,
})
const numeric = metadata.extend({
  years: z.array(year),
  kind: z.literal('conflict').optional(),
  credit: text,
  terms: url,
  scope: text,
  note: text.optional(),
  rankable: z.boolean().optional(),
  additive: z.boolean().optional(),
  code: text.optional(),
  idLabels: z.object({ title: text, unit: text, definition: text, scope: text }).optional(),
  world: series,
  worldLow: series.optional(),
  worldHigh: series.optional(),
  rows: z.record(text, series),
  events: z.record(year, z.array(event)).optional(),
})

// Parse to a new allowlisted object at every level, not a shallow copy of the demo.
export function project() {
  const [, , profiles, catalog, links, , flows, eras] = demo()
  const places = z.array(place).length(239).parse(Object.values(profiles))
  if (new Set(places.map((p) => p.code)).size !== places.length) throw Error('Duplicate place')
  const topics = z
    .array(numeric)
    .min(1)
    .max(256)
    .parse(Object.values(catalog).filter((t) => t.kind !== 'text'))
  const tracks = z.record(id, track).parse(eras)
  const routes = record
    .extend({ rows: z.record(text, z.object({ routes: z.array(id) })) })
    .parse(catalog.routes)
  const earthquakes = record.extend({ rows: z.record(text, quake) }).parse(catalog.earthquakes)
  const passages = z.array(passage).parse(links)
  if (topics.length + 2 !== Object.keys(catalog).length) throw Error('Unhandled text topic')
  const products = z.array(product).min(1).parse(flows)
  return {
    version: 1,
    historical: true,
    places,
    topics,
    tracks,
    routes,
    earthquakes,
    passages,
    products,
  }
}

if (import.meta.main) {
  const body = JSON.stringify(project()) + '\n'
  if (Buffer.byteLength(body) > 4 * 1024 * 1024) throw Error('Oversize evidence')
  const out = fileURLToPath(new URL('../out', import.meta.url)),
    dir = join(out, 'evidence')
  for (const path of [out, dir]) {
    mkdirSync(path, { recursive: true })
    if (!lstatSync(path).isDirectory()) throw Error('Invalid output directory')
  }
  const temp = join(dir, `v1-${process.pid}.tmp`)
  writeFileSync(temp, body, { flag: 'wx' })
  renameSync(temp, join(dir, 'v1.json'))
}
