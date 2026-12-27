export function parsePublication(bytes: Uint8Array): unknown {
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  let keys = 0
  const data: unknown = JSON.parse(
    text,
    (_key: string, value: unknown, context?: { source?: string }) => {
      if (typeof value === 'number' && context?.source !== String(value))
        throw Error('Noncanonical number')
      if (value !== null && typeof value === 'object' && !Array.isArray(value))
        keys += Object.keys(value).length
      return value
    },
  )

  // In valid JSON each unquoted colon introduces one member. Duplicate names
  // (including equivalent escapes) can only reduce the surviving key count.
  let members = 0
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    if (quoted && text[i] === '\\') i++
    else if (text[i] === '"') quoted = !quoted
    else if (!quoted && text[i] === ':') members++
  }
  if (members !== keys) throw Error('Duplicate publication key')
  return data
}
