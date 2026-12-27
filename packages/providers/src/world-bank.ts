import { z } from 'zod'
import { getJson } from './http.ts'
import { type Provider, snapshot } from './snapshot.ts'
import { check, measurement, ProviderError, rows, validate } from './validation.ts'

const units = {
  'SP.POP.TOTL': 'people',
  'NY.GDP.MKTP.CD': 'current US$',
  'NY.GDP.MKTP.KD.ZG': 'annual %',
  'SP.DYN.LE00.IN': 'years',
} as const
const query = z.strictObject({
  country: z
    .string()
    .regex(/^[A-Z]{3}$/)
    .refine((code) => code !== 'ALL'),
  indicator: z.enum(['SP.POP.TOTL', 'NY.GDP.MKTP.CD', 'NY.GDP.MKTP.KD.ZG', 'SP.DYN.LE00.IN']),
})
export type IndicatorQuery = z.infer<typeof query>
export type Observation = IndicatorQuery & {
  year: number
  value: number | null
  unit: (typeof units)[keyof typeof units]
  observationStatus: string | null
}

const response = z.tuple([
  z.object({
    page: z.literal(1),
    pages: z.literal(1),
    sourceid: z.literal('2'),
    total: z.int().positive(),
    lastupdated: z.iso.date(),
  }),
  rows(
    z.object({
      indicator: z.object({ id: z.string() }),
      countryiso3code: z.string(),
      unit: z.literal(''),
      date: z.string().regex(/^\d{4}$/),
      value: measurement.nullable(),
      obs_status: z.string().regex(/^[A-Z]{0,4}$/),
    }),
    100,
  ),
])

export const fetchIndicator: Provider<Observation, IndicatorQuery> = async (input) => {
  const parsed = query.safeParse(input)
  if (!parsed.success) throw new ProviderError('invalid-request')
  const { country, indicator } = parsed.data
  const source = {
    provider: 'world-bank',
    attribution:
      'The World Bank: World Development Indicators: ' +
      (indicator === 'SP.POP.TOTL'
        ? 'UN DESA Population Division, World Population Prospects; national statistical offices; Eurostat, Demographic Statistics; UN Statistics Division, Population and Vital Statistics Report.'
        : indicator === 'SP.DYN.LE00.IN'
          ? 'UN Population Division, World Population Prospects; national statistical offices; Eurostat Demographic Statistics.'
          : 'National statistical organizations and central banks; OECD, National Accounts data files; World Bank staff estimates.'),
    url: `https://api.worldbank.org/v2/country/${country}/indicator/${indicator}?format=json&per_page=100&source=2`,
  } as const
  const [meta, data] = validate(response, await getJson(source.url))
  check(meta.total === data.length)
  const release = Date.parse(meta.lastupdated)
  const records = data.map((row, index) => {
    const year = Number(row.date)
    check(row.indicator.id === indicator && row.countryiso3code === country)
    check(year >= 1960 && year <= new Date(release).getUTCFullYear())
    check(index === 0 || year === Number(data[index - 1]!.date) - 1)
    if (row.value !== null && indicator !== 'NY.GDP.MKTP.KD.ZG') check(row.value.compare(0) >= 0)
    if (row.value !== null && indicator === 'SP.POP.TOTL') check(row.value.isSafeInteger())
    if (row.value !== null && indicator === 'SP.DYN.LE00.IN') check(row.value.compare(150) <= 0)
    return {
      country,
      indicator,
      year,
      value: row.value?.value ?? null,
      unit: units[indicator],
      observationStatus: row.obs_status || null,
    }
  })
  return snapshot(source, release, 120 * 86_400_000, records)
}
