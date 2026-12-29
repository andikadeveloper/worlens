export interface Candidate {
  id: string
  topics: readonly string[]
  countries: readonly string[]
  regions: readonly string[]
  format: string
  level: string
  field?: object
  hash?: string
}

export interface Preferences {
  topics: string[]
  countries: string[]
  regions: string[]
  formats: string[]
  level: string
  following: string[]
  saved: string[]
  hidden: string[]
}

export interface Signal {
  id: string
  action: 'open' | 'skip' | 'useful' | 'known' | 'hard' | 'more' | 'complete' | 'save' | 'less'
}

interface Ranked {
  card: Candidate
  reason: 'interest' | 'place' | 'following' | 'related' | 'discovery' | 'format' | 'review'
  score: number
}

// Move each tied card through every starting slot without changing relevance.
function dailyOrder(rows: Ranked[], day: string) {
  const epochDay = Date.parse(day) / 86_400_000
  rows.sort((a, b) => {
    if (a.score !== b.score) return b.score - a.score
    if (a.card.id === b.card.id) return 0
    return a.card.id < b.card.id ? -1 : 1
  })
  const ordered: Ranked[] = []
  for (let start = 0; start < rows.length;) {
    let end = start + 1
    while (end < rows.length && rows[end].score === rows[start].score) end++
    const size = end - start
    const offset = ((epochDay % size) + size) % size
    for (let i = 0; i < size; i++) ordered.push(rows[start + ((offset + i) % size)])
    start = end
  }
  return ordered
}

interface Interaction {
  source: Candidate
  action: Signal['action']
  freshness: number
}

function session(
  inventory: ReadonlyMap<string, Candidate>,
  prefs: Preferences,
  signals: readonly Signal[],
) {
  const saved = new Set(prefs.saved)
  const history: Interaction[] = []
  // Only resolvable events count towards recency. The last signal is newest.
  let freshness = 1
  for (let i = signals.length - 1; i >= 0 && history.length < 32; i--) {
    const { id, action } = signals[i]
    const source = inventory.get(id)
    if (!source) continue
    history.push({ source, action, freshness })
    freshness *= 0.8
  }
  const bookmarks: Candidate[] = []
  for (const id of saved) {
    const source = inventory.get(id)
    if (source) bookmarks.push(source)
  }
  return { history, bookmarks }
}

function proximity(card: Candidate, source: Candidate) {
  if (sharesTopic(card, source)) return 1
  if (card.countries.some((c) => source.countries.includes(c))) return 0.8
  if (card.regions.some((r) => source.regions.includes(r))) return 0.25
  return 0
}

const weights = { open: 1, useful: 6, more: 9, complete: 4, save: 7, skip: -2, less: -10 }
const levels = ['beginner', 'intermediate', 'advanced']

function feedback(action: Signal['action'], source: Candidate, card: Candidate) {
  if (action !== 'known' && action !== 'hard') return weights[action]
  const step = levels.indexOf(card.level) - levels.indexOf(source.level)
  const desired = action === 'hard' ? -1 : 1
  return step === desired ? 5 : step * desired > 0 ? 3 : -4
}

function personalize(card: Candidate, { history, bookmarks }: ReturnType<typeof session>) {
  let review = 0
  let savedAffinity = 0
  let response = 0
  let repeat = 0
  for (const source of bookmarks) {
    if (source === card) review = 1
    else savedAffinity = Math.max(savedAffinity, 3 * proximity(card, source))
  }
  for (const { source, action, freshness } of history) {
    if (source === card) {
      if (action === 'save' || action === 'complete') review = Math.max(review, freshness)
      repeat = Math.max(repeat, 24 * freshness)
    } else {
      const delta = feedback(action, source, card) * proximity(card, source) * freshness
      // A save can arrive in both preferences and the session. Count it once.
      if (action === 'save') savedAffinity = Math.max(savedAffinity, delta)
      else response += delta
    }
  }
  const affinity = savedAffinity + response
  return {
    review,
    related: affinity > 0,
    adjustment: Math.max(-10, Math.min(10, affinity)) + review - repeat,
  }
}

// Preserve the daily order for equivalent choices. Repeats lose priority,
// never eligibility, even if the remaining inventory has only one subject.
function diversify(remaining: Ranked[], prior: Candidate[]) {
  const result: Ranked[] = []
  while (remaining.length) {
    const last = prior.at(-1)
    const previous = prior.at(-2)
    // Field routes start with the exact indicator, not the broader survey topic.
    const indicator = last?.field && last.hash?.match(/^#topic=[^&]+&/)?.[0]
    let best = -Infinity
    let bestRepeats = false
    let next = 0
    for (let i = 0; i < remaining.length; i++) {
      const { card, score } = remaining[i]
      if (remaining.length > 1 && card.id === last?.id) continue
      // Scores only decrease. A tie can still displace a repeated exercise.
      if (score < best || (score === best && !bestRepeats)) break
      const adjusted =
        score -
        (last && sharesTopic(card, last) ? 7 : 0) -
        (previous && sharesTopic(card, previous) ? 5 : 0)
      const repeats = Boolean(
        indicator && card.field && card.format === last.format && card.hash?.startsWith(indicator),
      )
      if (adjusted > best || (adjusted === best && bestRepeats && !repeats)) {
        next = i
        best = adjusted
        bestRepeats = repeats
      }
    }
    const chosen = remaining.splice(next, 1)[0]
    prior.push(chosen.card)
    result.push(chosen)
  }
  return result
}

function sharesTopic(card: Candidate, source: Candidate) {
  return card.topics.some((t) => source.topics.includes(t))
}

export function isFollowed(card: Candidate, following: ReadonlySet<string>) {
  return (
    card.topics.some((t) => following.has(t)) ||
    card.countries.some((c) => following.has(c)) ||
    card.regions.some((r) => following.has('region-' + r))
  )
}

/** Rank a reviewed local catalog. Signals run oldest to newest; day is a UTC YYYY-MM-DD. */
export function rankFeed(
  cards: readonly Candidate[],
  prefs: Preferences,
  signals: readonly Signal[],
  day: string,
  followingOnly = false,
  seen: readonly string[] = [],
  recent: readonly string[] = seen,
): { id: string; reason: string }[] {
  const hidden = new Set(prefs.hidden)
  const inventory = new Map<string, Candidate>()
  for (const card of cards) {
    if (!hidden.has(card.id) && !inventory.has(card.id)) inventory.set(card.id, card)
  }
  const context = session(inventory, prefs, signals)
  const shown = new Set(seen)
  const following = new Set(prefs.following)
  const rows: Ranked[] = []
  for (const card of inventory.values()) {
    if (shown.has(card.id)) continue
    const followed = isFollowed(card, following)
    if (followingOnly && !followed) continue
    const interest = card.topics.some((t) => prefs.topics.includes(t))
    const country = card.countries.some((c) => prefs.countries.includes(c))
    const region = card.regions.some((r) => prefs.regions.includes(r))
    const format = prefs.formats.includes(card.format)
    const score =
      (followed ? 7 : 0) +
      (interest ? 6 : 0) +
      (country ? 5 : region ? 4 : 0) +
      (format ? 2 : 0) +
      (prefs.level === card.level ? 1 : 0)
    const { review, related, adjustment } = personalize(card, context)
    let reason: Ranked['reason'] = 'discovery'
    if (followed) reason = 'following'
    else if (review) reason = 'review'
    else if (interest) reason = 'interest'
    else if (country || region) reason = 'place'
    else if (related) reason = 'related'
    else if (format) reason = 'format'
    rows.push({ card, score: score + adjustment, reason })
  }
  const prior = recent.slice(-2).flatMap((id) => inventory.get(id) ?? [])
  return diversify(dailyOrder(rows, day), prior).map(({ card, reason }) => ({
    id: card.id,
    reason,
  }))
}
