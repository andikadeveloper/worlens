import { z } from 'zod'
import { names } from './places'
export const byteLimit = 1024 * 1024
const eventLimit = 500
const text = (limit: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(limit)
    .refine((s) => !/[\p{Cc}\p{Cf}]/u.test(s))
const link = text(1024).refine((s) => {
  if (!/^https:\/\//.test(s) || /[\s\\]/u.test(s)) return false
  try {
    const u = new URL(s)
    return !u.username && !u.password && u.protocol === 'https:'
  } catch {
    return false
  }
})
const event = z.strictObject({
  id: z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/),
  code: z.string().refine((c) => names.has(c)),
  title: text(150),
  date: z.iso.date(),
  magnitude: z.number().min(-10).max(12).optional(),
  summary: text(600).optional(),
  source: text(90),
  url: link,
})
const pack = z.strictObject({
  version: z.literal(1),
  name: text(80),
  events: z.array(event).min(1).max(eventLimit),
})
export type Pack = z.infer<typeof pack>
export function parsePack(input: unknown): Pack {
  const events = input && typeof input === 'object' && 'events' in input ? input.events : undefined
  if (Array.isArray(events) && events.length > eventLimit)
    throw new Error(`Invalid pack. Include at most ${eventLimit} events.`)
  const result = pack.safeParse(input)
  if (!result.success)
    throw new Error('Invalid pack. Check the version, dates, place codes and HTTPS sources.')
  const data = result.data
  if (new Set(data.events.map((e) => e.id)).size !== data.events.length)
    throw new Error('Duplicate event ID.')
  data.events.sort((a, b) => b.date.localeCompare(a.date))
  return data
}
export function readPack(raw: string) {
  if (new TextEncoder().encode(raw).length > byteLimit) throw new Error('Pack exceeds 1 MiB.')
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw new Error('Not a valid JSON file.')
  }
  return parsePack(value)
}
