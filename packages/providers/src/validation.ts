import { z } from 'zod'

export class ProviderError extends Error {
  readonly name = 'ProviderError'
  readonly code: 'invalid-data' | 'invalid-request' | 'network' | 'timeout' | 'too-large' | 'http'
  readonly status: number | undefined
  readonly retryAfterMs?: number
  constructor(code: ProviderError['code'], status?: number, retryAfterMs?: number) {
    super(code)
    this.code = code
    this.status = status
    this.retryAfterMs = retryAfterMs
  }
}

export function check(valid: unknown): asserts valid {
  if (!valid) throw new ProviderError('invalid-data')
}

export function validate<T>(schema: z.ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input)
  check(parsed.success)
  return parsed.data
}

// Compare decimals as a base-10 order and significant digits, never expanding exponents.
function decimal(token: string) {
  const [mantissa, exponent = '0'] = token.replace(/^-/, '').split(/[eE]/)
  const [whole, fraction = ''] = mantissa.split('.')
  const digits = (whole + fraction).replace(/^0+/, '')
  return {
    order: digits.length - fraction.length + Number(exponent),
    digits: digits.replace(/0+$/, ''),
  }
}

// Keep lossy conversions out of integer and literal schemas. Only measurements
// may opt into them, with ties at a boundary decided by the source token.
class Reading {
  readonly value: number
  private readonly direction: number
  constructor(value: number, direction = 0) {
    this.value = value
    this.direction = direction
  }
  compare(bound: number) {
    return this.value === bound ? this.direction : this.value - bound
  }
  isSafeInteger() {
    return this.direction === 0 && Number.isSafeInteger(this.value)
  }
}

export function reviveNumber(_key: string, value: unknown, context?: { source?: string }) {
  if (typeof value !== 'number') return value
  const raw = context?.source
  // Invalid numbers fail only if consumed by the schema, not in unrelated metadata.
  if (!raw || raw.length > 128 || !Number.isFinite(value)) return NaN
  const canonical = String(value)
  if (raw === canonical) return value
  const source = decimal(raw)
  if (!source.digits) return value
  if (value === 0) return NaN // nonzero underflow
  const parsed = decimal(canonical)
  const order = source.order - parsed.order
  if (order === 0 && source.digits === parsed.digits) return value
  const direction = order || (source.digits < parsed.digits ? -1 : 1)
  return new Reading(value, Math.sign(value) * direction)
}

export const measurement = z.union([
  z.number().transform((v) => new Reading(v)),
  z.instanceof(Reading),
])

export const plainText = z
  .string()
  .max(512)
  .regex(/^[^<>\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]+$/u)
  .refine((v) => v.trim().length > 0)

// Bound work before generating validation issues for individual records.
export function rows<T>(schema: z.ZodType<T>, limit: number) {
  return z
    .custom<unknown[]>((value) => Array.isArray(value) && value.length <= limit)
    .pipe(z.array(schema))
}
