import { z } from 'zod'

export const topicId = z.string().regex(/^[a-z0-9-]{1,64}$/)
export const placeId = z.string().regex(/^[A-Z]{3}$/)
export const year = z.string().regex(/^[0-9]{4}$/)
const label = z.string().trim().min(1).max(2048)
const citation = z
  .url({ protocol: /^https$/ })
  .max(1024)
  .refine((value) => {
    const url = new URL(value)
    return !url.username && !url.password
  })
export const topic = z.object({
  id: topicId,
  title: label,
  unit: label,
  definition: label,
  source: label,
  url: citation,
  terms: citation.optional(),
  credit: label.optional(),
  scope: label.optional(),
  note: label.optional(),
  rankable: z.boolean().optional(),
  additive: z.boolean().optional(),
  code: label.optional(),
  kind: z.enum(['text', 'conflict', 'numeric']).default('numeric'),
  years: z
    .array(z.string().regex(/^\d{4}(?:–\d{2})?$/))
    .min(1)
    .max(256),
})
export type Snapshot = {
  countries: { id: string; name: string; lon: number; lat: number }[]
  topics: z.infer<typeof topic>[]
  observations: {
    topic: string
    country: string
    year: string
    value: number
    low?: number
    high?: number
  }[]
}
const page = {
  limit: z
    .string()
    .regex(/^[1-9]\d{0,2}$/)
    .transform(Number)
    .pipe(z.number().max(250))
    .default(100),
  offset: z
    .string()
    .regex(/^(0|[1-9]\d{0,5})$/)
    .transform(Number)
    .pipe(z.number().max(250000))
    .default(0),
}
const coordinate = (max: number) =>
  z
    .string()
    .regex(/^-?\d{1,3}(?:\.\d{1,8})?$/)
    .transform(Number)
    .pipe(z.number().min(-max).max(max))
    .optional()
const schemas = {
  observations: z.strictObject({
    ...page,
    topic: topicId,
    country: placeId.optional(),
    year: year.optional(),
  }),
  countries: z
    .strictObject({ ...page, id: placeId.optional(), lat: coordinate(90), lon: coordinate(180) })
    .refine((q) => (q.lat === undefined) === (q.lon === undefined)),
  topics: z.strictObject({ ...page, id: topicId.optional() }),
  sources: z.strictObject({ ...page, id: topicId.optional() }),
  freshness: z.strictObject({}),
}
export type Route = keyof typeof schemas
export function isRoute(route: string): route is Route {
  return Object.hasOwn(schemas, route)
}
export const refreshSeconds = z.coerce
  .number()
  .int()
  .min(60)
  .max(86400)
  .parse(process.env.REFRESH_SECONDS ?? 3600)
export type Query = {
  limit?: number
  offset?: number
  id?: string
  topic?: string
  country?: string
  year?: string
  lat?: number
  lon?: number
}
export function query(route: string, params: URLSearchParams): Query | null {
  if (!isRoute(route) || params.size !== new Set(params.keys()).size) return null
  return schemas[route].safeParse(Object.fromEntries(params)).data ?? null
}
