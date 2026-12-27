import { createHash } from 'node:crypto'

// Only the generated atlas runs scripts. Directory pages, JSON and embeds don't.
export function policy(reader: string | null, embed = false, markets = false) {
  const hashes: string[] = []
  if (reader !== null) {
    const scripts = [...reader.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    if (scripts.length !== 2 || reader.match(/<script\b/gi)?.length !== 2 || embed)
      throw Error('Unexpected reader scripts')
    for (const [, body] of scripts) {
      const digest = createHash('sha256').update(body.replace(/\r\n?/g, '\n')).digest('base64')
      hashes.push(`'sha256-${digest}'`)
    }
  }
  return [
    "default-src 'none'",
    `script-src ${hashes.join(' ') || "'none'"}`,
    reader === null ? "connect-src 'none'" : "connect-src 'self'",
    ...(reader !== null && markets ? ['frame-src https://www.tradingview-widget.com'] : []),
    "style-src 'unsafe-inline'",
    'font-src data:',
    'img-src data: blob:',
    "base-uri 'none'",
    "form-action 'none'",
    ...(embed ? [] : ["frame-ancestors 'none'"]),
  ].join('; ')
}
