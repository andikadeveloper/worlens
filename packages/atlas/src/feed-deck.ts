import { feedChoice } from '../../domain/src/progression.ts'
import { createReaderStore, stories } from './reader-state.ts'
import { isFollowed, rankFeed, type Signal } from '../../domain/src/feed-rank.ts'
import { cards, originals, type FeedCard } from './feed-catalog.ts'
import { type Profile } from './feed-profile.ts'

export const byCard = /* @__PURE__ */ new Map(/* @__PURE__ */ cards.map((c) => [c.id, c] as const))
export const utcDay = () => new Date().toISOString().slice(0, 10)
export const readId = (hash: string) =>
  hash.startsWith('#read=') ? hash.slice(6) : hash.startsWith('#practice=') ? hash.slice(10) : ''
function surveyOptions() {
  return {
    topics: [...new Set(cards.flatMap((c) => c.topics))],
    regions: [...new Set(cards.flatMap((c) => c.regions))],
    countries: [...new Set(originals.flatMap((c) => c.countries))],
    formats: [...new Set(cards.map((c) => c.format))],
  }
}
export const choices = /* @__PURE__ */ surveyOptions()
type Choice = { id: string; reason: string }
type Visit = { token: symbol; choice: Choice }
interface Position {
  sequence: Visit[]
  index: number
  seen: string[]
  size: number
  reconciled?: { profile: Profile }
}
const traversalLimit = 80
function start(): Position {
  return { index: 0, sequence: [], seen: [], size: 0 }
}

// Removing every visit can join two appearances of the same story. Keep just
// one such stop and preserve the cursor (or select the next surviving stop).
function prune(pos: Position, keep: (id: string) => boolean) {
  const sequence: Visit[] = []
  let index: number | undefined
  for (const [i, row] of pos.sequence.entries()) {
    if (!keep(row.choice.id)) continue
    if (row.choice.id !== sequence.at(-1)?.choice.id) sequence.push(row)
    // A prepared step must start from this exact visit, not an earlier pass.
    else if (i === pos.index) sequence[sequence.length - 1] = row
    if (i >= pos.index) index ??= sequence.length - 1
  }
  pos.sequence = sequence
  pos.index = index ?? sequence.length
  pos.seen = pos.seen.filter(keep)
}

export function createDeck(store = createReaderStore(), cards: readonly FeedCard[] = originals) {
  function eligibleIds(p: Profile, following: boolean) {
    const follows = new Set(p.following)
    const hidden = new Set(p.hidden)
    return new Set(
      cards
        .filter((card) => !hidden.has(card.id) && (!following || isFollowed(card, follows)))
        .map((card) => card.id),
    )
  }
  function retainEligible(pos: Position, p: Profile, following: boolean) {
    const eligible = eligibleIds(p, following)
    pos.size = eligible.size
    prune(pos, (id) => eligible.has(id))
    if (pos.size <= 1) pos.index = 0
    return eligible
  }

  const signals: Signal[] = []
  const panels = new Map<symbol | string, number>()
  const panelKey = (hash: string) => {
    const pos = positions.get(hash)
    return pos?.sequence[pos.index]?.token ?? hash
  }
  const positions = new Map<string, Position>()
  const shown = (id: string) => store.getState().stories.revealed[id] === true
  const answered = (id: string) => Object.hasOwn(store.getState().stories.selections, id)
  let adaptive = true,
    lastWheel = -Infinity
  function reset(mode = adaptive) {
    adaptive = mode
    lastWheel = -Infinity
    signals.length = 0
    panels.clear()
    positions.clear()
    store.dispatch(stories.actions.clear())
  }
  function record(id: string, action: Signal['action']) {
    addSignal(signals, id, action)
  }
  function addSignal(events: Signal[], id: string, action: Signal['action']) {
    if (!adaptive) return
    events.push({ id, action })
    if (events.length > 80) events.shift()
  }
  function order(p: Profile, following = false) {
    return rankFeed(cards, p, signals, utcDay(), following)
  }
  function refreshReasons(p: Profile, choices: Choice[]) {
    const follows = new Set(p.following)
    let reasons: Map<string, string> | undefined
    for (const choice of choices) {
      const card = byCard.get(choice.id)
      if (card && isFollowed(card, follows)) choice.reason = 'following'
      else if (choice.reason === 'following') {
        reasons ??= new Map(order(p).map((c) => [c.id, c.reason]))
        choice.reason = reasons.get(choice.id) ?? choice.reason
      }
    }
  }
  // Only live positions own their choices. Simulations share visit objects so
  // a held step can check their identity, but must not edit their explanations.
  function adoptProfile(pos: Position, p: Profile, following: boolean) {
    pos.reconciled = { profile: p }
    if (following) return // Every eligible Following visit already has this reason.
    refreshReasons(
      p,
      pos.sequence.map((row) => row.choice),
    )
  }
  function reconcile(pos: Position, p: Profile, following: boolean) {
    retainEligible(pos, p, following)
    adoptProfile(pos, p, following)
  }
  function current(hash: string, p: Profile): Choice | undefined {
    const single = readId(hash)
    if (single) return { id: single, reason: 'link' }
    const pos = positions.get(hash) ?? start()
    reconcile(pos, p, hash === '#following')
    const card = select(hash, p, pos, signals)
    if (pos.size) positions.set(hash, pos)
    else positions.delete(hash)
    return card
  }
  function select(hash: string, p: Profile, pos: Position, events: readonly Signal[]) {
    const following = hash === '#following'
    if (!pos.size) return undefined
    const previous = pos.sequence[pos.index]?.choice
    if (previous) return previous
    const recent = pos.sequence.slice(-2).map((row) => row.choice.id)
    if (pos.seen.length === pos.size) pos.seen = []
    const ranked = rankFeed(cards, p, events, utcDay(), following, pos.seen, recent)
    // Give first-time readers one worked scenario before the daily rotation.
    const opening =
      !following &&
      !events.length &&
      !pos.sequence.length &&
      ranked.length === cards.length &&
      ranked.every((row) => row.reason === 'discovery') &&
      !p.level
    const progress = store.getState().learning
    const next =
      adaptive && progress.active && !following
        ? feedChoice(
            ranked.length > 1 && !pos.seen.length
              ? ranked.filter((row) => row.id !== recent.at(-1))
              : ranked,
            cards,
            progress,
            pos.seen.length,
          )
        : opening
          ? (ranked.find((row) => row.id === 'hormuz-week') ?? ranked[0])
          : ranked[0]
    if (next) {
      pos.seen.push(next.id)
      pos.sequence.push({ token: Symbol(), choice: next })
      if (pos.sequence.length > traversalLimit) {
        pos.sequence.shift()
        pos.index--
      }
    }
    return next
  }
  function move(hash: string, p: Profile, direction: number) {
    return prepare(hash, p, direction)?.commit() ?? false
  }
  function simulate(hash: string, p: Profile, direction: number) {
    const pos = positions.get(hash) ?? start()
    const preview = { ...pos, sequence: [...pos.sequence], seen: [...pos.seen] }
    const eligible = retainEligible(preview, p, hash === '#following')
    const from = preview.sequence[preview.index]
    const events = [...signals]
    const leaving = advance(preview, direction)
    considerSkip(leaving, events)
    const card = select(hash, p, preview, events)
    return { card, preview, eligible, from, leaving }
  }
  function peek(hash: string, p: Profile, direction: number): Choice | undefined {
    if (readId(hash)) return current(hash, p)
    const { card } = simulate(hash, p, direction)
    if (!card) return
    const copy = { ...card }
    if (hash !== '#following') refreshReasons(p, [copy])
    return copy
  }
  // A direct link has no feed cursor. Resume the reader's current story if
  // different, otherwise advance normally. A cancelled drag must never start
  // or replace a feed, nor count the shared story as skipped.
  function continueFrom(id: string, p: Profile) {
    const hash = '#feed'
    const pos = positions.get(hash)
    const visit = pos?.sequence[pos.index]
    if (visit && !p.hidden.includes(visit.choice.id)) {
      if (visit.choice.id === id) return prepare(hash, p, 1)
      return {
        id: visit.choice.id,
        commit: () =>
          positions.get(hash) === pos &&
          pos?.sequence[pos.index] === visit &&
          !p.hidden.includes(visit.choice.id),
      }
    }
    const preview = start()
    const eligible = retainEligible(preview, p, false)
    if (eligible.has(id)) {
      if (eligible.size === 1) return
      preview.sequence.push({ token: Symbol(), choice: { id, reason: 'link' } })
      preview.seen.push(id)
      preview.index++
    }
    const card = select(hash, p, preview, signals)
    if (!card) return
    return {
      id: card.id,
      commit() {
        if (positions.get(hash) !== pos || p.hidden.includes(card.id)) return false
        positions.set(hash, preview)
        return true
      },
    }
  }
  function prepare(hash: string, p: Profile, direction: number) {
    const pos = positions.get(hash)
    if (!pos || readId(hash)) return
    const { card, preview, eligible, from, leaving } = simulate(hash, p, direction)
    if (!from || from !== pos.sequence[pos.index] || !card || card.id === from.choice.id) return
    const { sequence, seen, reconciled } = pos
    let attempted = false
    return {
      lessonDue: direction > 0 && pos.index + 1 === sequence.length && pos.seen.length % 4 === 0,
      visit: preview.sequence[preview.index].token,
      id: card.id,
      commit() {
        if (attempted) return false
        attempted = true
        // Never restore a pruned route, a different visit or an expired pass.
        if (
          positions.get(hash) !== pos ||
          pos.sequence[pos.index] !== from ||
          pos.sequence.length !== sequence.length ||
          pos.sequence.some((row, i) => row !== sequence[i]) ||
          // A pass can still exclude stories evicted from the bounded route.
          pos.seen.length !== seen.length ||
          pos.seen.some((id, i) => id !== seen[i])
        )
          return false
        // A later reconciliation can replace the profile without changing any visits.
        // Otherwise prepare's profile is newest (e.g. a second story just unhidden).
        const latest = pos.reconciled && pos.reconciled !== reconciled ? pos.reconciled.profile : p
        const live = eligibleIds(latest, hash === '#following')
        if (live.size !== eligible.size || [...eligible].some((id) => !live.has(id))) return false
        // Keep signals made during the gesture; only the staged route is pinned.
        considerSkip(leaving, signals)
        adoptProfile(preview, latest, hash === '#following')
        positions.set(hash, preview)
        return true
      },
    }
  }
  function advance(pos: Position, step: number) {
    const card = pos.sequence[pos.index]?.choice
    if (step > 0 && card && pos.size > 1) {
      pos.index++
      if (pos.index === pos.sequence.length) return card.id
    } else if (step < 0) pos.index = Math.max(0, pos.index - 1)
  }
  function considerSkip(id: string | undefined, events: Signal[]) {
    if (id && !shown(id) && !events.some((s) => s.id === id && s.action !== 'skip'))
      addSignal(events, id, 'skip')
  }
  function reveal(c: FeedCard, key = c.id) {
    if (!shown(key) && !answered(key)) record(c.id, 'complete')
    store.dispatch(stories.actions.reveal(key))
  }
  function remove(id: string) {
    for (const pos of positions.values()) prune(pos, (key) => key !== id)
  }
  return {
    panel: (hash: string, token?: symbol) => panels.get(token ?? panelKey(hash)) ?? 0,
    setPanel(hash: string, n: number) {
      panels.set(panelKey(hash), n)
      const first = panels.keys().next().value
      if (first && panels.size > 200) panels.delete(first)
    },
    wheelReady: (now: number) => now - lastWheel >= 550,
    markWheel(now: number) {
      lastWheel = now
    },
    current,
    restoreCard(hash: string, p: Profile, id: string) {
      if (hash !== '#feed' && hash !== '#following') return
      const choice = order(p, hash === '#following').find((row) => row.id === id)
      if (!choice) return
      const pos = start()
      pos.sequence.push({ token: Symbol(), choice })
      pos.seen.push(id)
      positions.set(hash, pos)
    },
    // Neither a card ID (repeated passes) nor an index (pruning) identifies a stop.
    visit(hash: string) {
      const pos = positions.get(hash)
      return pos?.sequence[pos.index]?.token
    },
    resume(hash: string, p: Profile, token: symbol) {
      const pos = positions.get(hash)
      if (!pos) return false
      reconcile(pos, p, hash === '#following')
      const index = pos.sequence.findIndex((row) => row.token === token)
      if (index < 0) return false
      pos.index = index
      return true
    },
    peek,
    prepare,
    continueFrom,
    move,
    order,
    refreshFollows(p: Profile, editing = false) {
      const pos = positions.get('#following')
      if (pos && !editing) {
        reconcile(pos, p, true)
        if (!pos.size) positions.delete('#following')
      }
      const feed = positions.get('#feed')
      if (feed) adoptProfile(feed, p, false)
    },
    record,
    reset,
    reveal,
    answer: (id: string) => store.getState().stories.selections[id],
    choose(id: string, n: number, key = id) {
      if (!answered(key) && !shown(key)) record(id, 'complete')
      store.dispatch(stories.actions.select({ id: key, index: n }))
    },
    remove,
    shown,
    position: (hash: string) => positions.get(hash)?.index ?? 0,
    restart: (hash: string) => positions.delete(hash),
    adaptive: () => adaptive,
    changeMode: () => reset(!adaptive),
    history: () =>
      Array.from(
        new Set(
          signals
            .filter((s) => ['complete', 'open'].includes(s.action))
            .reverse()
            .map((s) => s.id),
        ),
      ),
  }
}
export type Deck = ReturnType<typeof createDeck>
