// Folding is for lookup only. The original feature is the flight/profile key.
function fold(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ø', 'o')
    .replaceAll('&', 'and')
    .replace(/[^\p{L}\p{N}]/gu, '')
}

export function createFinderIndex(entries) {
  const rows = entries
    .map((country) => {
      const { name, nameLong, isoA2, isoA3, isoN3 } = country.properties
      const region = isoA3 || country.properties.adm0A3,
        label = name
      const variants = [label, name, nameLong, region].filter(Boolean)
      if (label.startsWith('Saint ')) variants.push(label.replace('Saint ', 'St '))
      const names = variants.map(fold)
      const words = label.split(/\s+/).map(fold)
      const identifiers = [isoA2, isoA3, isoA3 && isoN3, region].filter(Boolean).map(fold)
      return {
        country,
        name,
        label,
        region,
        letter: names[0][0].toUpperCase(),
        names,
        words,
        identifiers,
      }
    })
    .sort((a, b) => a.label.localeCompare(b.label, 'en', { sensitivity: 'base' }))

  return (query) => {
    if (!query.trim()) return rows
    const term = fold(query)
    if (!term) return []
    const exact = [],
      prefixes = [],
      related = [],
      partial = []
    for (const row of rows) {
      if (row.names.includes(term) || row.identifiers.includes(term)) exact.push(row)
      else if (row.names.some((key) => key.startsWith(term))) prefixes.push(row)
      else if (row.words.includes(term)) related.push(row)
      else if (term.length > 1 && row.names.some((key) => key.includes(term))) partial.push(row)
    }
    return [...exact, ...prefixes, ...related, ...(exact.length ? [] : partial)]
  }
}
