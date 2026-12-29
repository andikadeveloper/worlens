import { setTimeout as wait } from 'node:timers/promises'
import { check, ProviderError, reviveNumber } from './validation.ts'

export async function boundedText(
  response: Response,
  signal: AbortSignal,
  limit: number,
  types: string[],
): Promise<string> {
  const reader = response.body?.getReader()
  check(reader)
  const cancel = () => {
    void reader.cancel().catch(() => {})
  }
  signal.addEventListener('abort', cancel, { once: true })
  try {
    const mime = response.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()
    check(mime && types.includes(mime))
    if (Number(response.headers.get('content-length')) > limit) throw new ProviderError('too-large')
    const bytes = new Uint8Array(limit)
    let used = 0
    for (;;) {
      const { done, value } = await reader.read()
      signal.throwIfAborted()
      if (done) break
      if (used + value.byteLength > limit) throw new ProviderError('too-large')
      bytes.set(value, used)
      used += value.byteLength
    }
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, used))
    } catch {
      throw new ProviderError('invalid-data')
    }
  } finally {
    signal.removeEventListener('abort', cancel)
    cancel()
  }
}

async function json(response: Response, signal: AbortSignal): Promise<unknown> {
  const text = await boundedText(response, signal, 1024 * 1024, [
    'application/json',
    'application/geo+json',
  ])
  try {
    return JSON.parse(text, reviveNumber)
  } catch {
    throw new ProviderError('invalid-data')
  }
}

// Package-private. Only adapters construct URLs. Never forward a caller's Request.
export async function getJson(url: string, retry = true, timeoutMs = 8000): Promise<unknown> {
  const controller = new AbortController()
  const { signal } = controller
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    for (let attempt = 0; ; attempt++) {
      const response = await fetch(url, {
        redirect: 'error',
        cache: 'no-store',
        credentials: 'omit',
        signal,
        headers: { Accept: 'application/json, application/geo+json' },
      })
      if (response.status === 200) return await json(response, signal)
      void response.body?.cancel().catch(() => {})
      if (
        !retry ||
        attempt > 0 ||
        ![502, 503, 504].includes(response.status) ||
        response.headers.has('retry-after')
      ) {
        throw new ProviderError('http', response.status)
      }
      await wait(250, undefined, { signal })
    }
  } catch (e) {
    if (signal.aborted) throw new ProviderError('timeout')
    if (e instanceof ProviderError) throw e
    throw new ProviderError('network')
  } finally {
    clearTimeout(timer)
  }
}
