// These are fictional constraints. Both language editions and the grader
// use the same inputs for a rank on a given UTC date.
export interface Submission {
  rank: number
  day: number
  quantity: number
  decision: number
}

export function constraints(rank: number, day: number) {
  // Independent cycles vary the two limits and the terms of the agreement.
  // Keep both limits positive and distinct so the decision has a unique answer.
  const first = 32 + ((37 * day + 11 * rank) % 97)
  const distance = 1 + ((13 * day + 7 * rank) % 23)
  const second = first + ((day * 31 + rank * 5) % 89 < 44 ? distance : -distance)
  const offset = 3 + ((7 * day + rank) % 17)
  const days = 2 + ((day + rank) % 4)
  const total = first + offset
  const decision = first < second ? 0 : 1
  const limit = Math.min(first, second)
  // Passenger seats, lost loads, export permits, canal access, shared
  // terminal capacity, and distinct observations across two reports.
  const quantity = [
    limit,
    (Math.max(first, second) - limit) * days,
    total - limit,
    limit * days + offset,
    limit,
    first + second - Math.min(offset, second - 1),
  ][rank]
  return { first, second, offset, days, total, limit, decision, quantity }
}
