# Offline feed experiment

Use this to test a ranking hypothesis against a **frozen deterministic feed**, not to serve recommendations. The reader does not import it. No tracker, data exporter, external model, network, model file, live experiment or activation switch is included. The only included study is **synthetic**. It says nothing about real readers.

## Run locally

From the repository root with its Node version and dependencies installed:

```sh
node --test tests/feed-experiment.test.ts
```

The tests build labeled artificial slates in memory and invoke the real CLI. In the deliberately easy case, half the matches need related topics and half need co-likes; the logged first item is always dismissed. Other cases reverse labels, break consent and induce drift. For a separately authorized study, pipe one UTF-8 JSON object (at most 8 MiB) from restricted storage, never from a public build or a remote URL:

```sh
node scripts/feed-experiment.ts --stdin < "$APPROVED_STUDY_JSON"
```

No input is discovered automatically. Do not copy studies into this repository, CI, application logs or published assets. Treat even the aggregate report as restricted. An error, timeout, missing report or unexpected exit always means **keep the baseline**.

## Prepare the input

**No real tracking or data collection is authorized by this guide.** Before using existing records, an accountable reviewer must confirm purpose-specific consent, continued permission, withdrawal handling, redistribution restrictions, de-identification, retention and deletion. The tool checks assertions and structure; it cannot prove permission or anonymity. Linkable study tokens can still be sensitive. Never reuse browser identifiers, account hashes, saved choices or progress records. Use independent random study-only tokens with no re-identification key in the input. Exclude anyone with unknown or withdrawn consent upstream. If permission changes, invalidate affected runs, remove the records and derived reports under the approved deletion process and start over.

This **synthetic shape example** is intentionally too small to pass:

```json
{
  "source": "synthetic",
  "anonymized": true,
  "researchConsent": true,
  "historyEnd": 7,
  "trainEnd": 14,
  "catalog": [
    {
      "id": "a",
      "topics": ["rice"],
      "countries": ["IDN"],
      "regions": [],
      "format": "map",
      "level": "intro"
    },
    {
      "id": "b",
      "topics": ["water"],
      "countries": [],
      "regions": [],
      "format": "map",
      "level": "intro"
    }
  ],
  "related": [["rice", "water"]],
  "slates": [
    {
      "subject": "0123456789abcdef0123456789abcdef",
      "day": 5,
      "consent": true,
      "items": [
        { "id": "a", "position": 1, "outcome": "helpful" },
        { "id": "b", "position": 2, "outcome": "learned" }
      ]
    }
  ]
}
```

- `source` is `synthetic` or `consented`. Both require both assertions and `consent: true` on **every** slate. Unknown fields, duplicate JSON keys, malformed values or a single refusal reject the batch. No free text, demographics, names, locations of readers, timestamps or raw activity streams.
- Write `historyEnd`, `trainEnd`, `day` and `position` as plain JSON integers in the safe integer range. The CLI checks the original number tokens and rejects decimals, exponents and `-0`, even when they parse as valid integers.
- Freeze eligibility, catalog, related-topic edges, baseline version, sampling rule and cuts **before** examining outcomes. Project just the six illustrated fields from eligible `cards` into `catalog` (2–2,000 unique IDs). Use stable codes: 1–96 ASCII letters, digits, `.`, `_`, `:` or `-`, starting with a letter or digit. Each tag list has at most 32 distinct codes; at least one topic is required. `related` contains up to 256 undirected pairs of distinct catalog topics, or `[]`.
- Each slate is one previously judged comparison, with a study-local `subject` (32 lowercase hex digits) and nonnegative integer study `day`. Include **at most one slate per subject per window**, selected without looking at outcomes. Up to 10,000 slates total. Supply 2–20 distinct catalog items per slate, each with a complete logged baseline `position` (1 through slate size) and explicit judgment. Never derive order from labels or turn missing observations into negatives.
- Use mutually exclusive educational satisfaction judgments: `learned` (1), `helpful` (0.75), `neutral` (0.25), `dismissed` (0). These are study assumptions, not measured learning gains. No watch-time, click or return proxy is used.

## What the report measures

1. **History** (`day <= historyEnd`): freeze each subject's helpful/learned items and their item-to-item neighbors. Cosine on binary subject sets requires at least five distinct co-likers per pair; retrieve up to ten neighbors per seed, breaking equal scores by ascending ASCII item ID. Sparse unit vectors weight direct topics 2, related topics 1 and each namespaced country, region, format and level 1. Each candidate gets its strongest semantic cosine and strongest retrieved neighbor score across seeds. No history gives two zeros.
2. **Fit** (`historyEnd < day <= trainEnd`): train logistic regression with a bias and those two features on the bounded judgments, weighting each slate equally. The fixed 80 full-batch updates start at zero. Neither training nor holdout judgments update the history index.
3. **Holdout** (`day > trainEnd`): replay the same eligible, fully judged pool for both policies. Compare logged first position against highest learned score, breaking ties in baseline order. `baseline` and `learned` give mean top-one satisfaction and fractions learned and dismissed. `collaborativeHitRate` is the fraction of holdout slates with a retrieved positive item, not full-catalog recall.
4. **Controlled replay**: assign once per study token using the first SHA-256 byte of `offline-feed-v1:` followed by the token (below 128 selects treatment). `controlled.delta` compares treatment's learned first pick with control's logged first pick across the two groups. `lower95` subtracts a one-sided Hoeffding margin for independent bounded observations. This is a screening heuristic, **not an online A/B test or evidence of causal lift**. Shared training subjects, exposure and position bias, missing judgments, repeated analysis or non-random tokens can invalidate inference. Unseen items and voluntary return are not evaluated.

## Gates, monitoring and rollback

These are conservative research thresholds, not a power calculation or release criteria. An improvement of exactly 0.02 and drift of exactly 0.20 pass their respective checks. The evaluator averages paired quarter-point differences and computes drift from counts before dividing.

- **Exit 2:** refuse invalid or insufficient data without printing rows. Require ordered cuts, at least 50 distinct subjects per window, 20 per holdout arm, supported neighbors and at least 20 mixed positive/nonpositive slates with varying collaborative scores in **each** of fit and holdout.
- **Exit 1:** `keep-baseline`. Inspect `blockers`: paired satisfaction improvement below 0.02, fewer learned outcomes, more dismissals, nonpositive controlled lower bound, arm-size difference over three times the square root of holdout size, or `drift`. Drift means total variation distance above 0.20 between fit and holdout topic-tag frequencies or outcome frequencies across all slate items.
- **Exit 0:** `offline-review-only`. Even a passing report sets `deploy: false`. Synthetic success only checks the implementation.

For each separately approved fresh window, compare aggregate counts, retrieval hit rate, top-one metrics, arm balance and drift with prior approved reports. Investigate changes in catalog coverage, sampling, label meaning and baseline version before comparing windows. Do not tune on a failed holdout or repeatedly split until it passes. On a failure or privacy concern, stop the study, discard the in-memory run, quarantine or delete invalid reports and keep the deterministic reader unchanged. There is no deployed model to roll back. Any future reader change needs independent review, adequate new evidence and separate approval.
