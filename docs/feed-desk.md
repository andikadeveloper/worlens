# Review a World Brief batch offline

Use the [desk CLI](../scripts/feed-desk.ts) from an installed workspace only if you already have permission to keep **source-verified local headlines**. It compares two complete selections for an editor. It does not discover stories, fetch a feed, check a remote page, decide geopolitical relevance or publish. There is no default publisher list, background job, database or credential. The [hosted reader](feed-today.md#check-world-brief) and public builds are unchanged.

**Do not use the reporting endpoint.** The [official adapter](../packages/providers/src/reporting.ts) is request-only GOV.UK metadata. Its timestamp may be an update and it supplies neither event geography nor permission to retain results. Never schedule, copy, hash or queue that response. The desk shares the adapter’s [validation helpers](../packages/providers/src/validation.ts), not its data. It excludes GOV.UK and The Conversation. See [provider restrictions](providers.md#coverage-and-reuse). No publisher is newly authorized here.

## Prepare a verified packet

1. Outside Git and any served directory, a source reviewer checks each original page and applicable rights. Record the publisher, original headline, first publication instant, direct canonical destination, author and required credit, terms, allowed storage and display, retention deadline, evidence for the country context, reviewer and check time. If any of these are uncertain, hold the item. A place mentioned in a title is not an incident location.
2. Put exactly two fields in `reviewed/packet.json`, a UTF-8 JSON object: `previous` (the last accepted complete input edition, or `null` on the first run) and `current` (the new complete selection). Each edition uses the [brief.json example and schema](updates.md#try-it-privately), **not** a list of changes. For example, wrap the synthetic example as `{"previous":null,"current":…}` with the full object in place of `…`. No article bodies, images or private notes. Never submit an incomplete check or retrieval failure as an empty selection.
3. Check both snapshots against the review record, including omitted events. Only after that, have the reviewer supply the lowercase SHA-256 of the **exact packet bytes**, including the final newline, through a separately protected channel. For example, take the first field of `sha256sum reviewed/packet.json` during that manual check. Store just the 64 characters and a newline in `reviewed/source.sha256`. Do not let the input writer or a scheduled command generate its own pin. This is an exact-input check, not a signature, a licence or verification of facts by the script.

The whole packet is bounded to 1 MiB and each edition to 1,024 rows. Duplicate keys, noncanonical numbers, extra fields, invalid UTC instants and unknown [atlas place codes](../atlas/places.json) fail the whole run. Use plain, unpadded labels and lowercase alphanumeric event IDs separated by single hyphens. Within each selection, events, direct URLs and normalized headlines must be unique. Use canonical HTTPS for both the source and terms links. Each lowercase DNS hostname can have at most 253 ASCII characters including dots, with at most 63 per label. Use a non-root ASCII path with unreserved characters (no segment starting with a dot). Omit credentials, ports, queries, fragments and escapes. Check redirects and publisher identity manually; syntax cannot prove either.

All rows must be valid at their edition’s `checkedAt`, including rows now expired. The check cannot regress or be in the future. Use the original `publishedAt` and an exclusive `expiresAt` no later than the earlier of the rights deadline and seven days after publication. A new check never renews a story.

## Queue once or repeat by explicit opt-in

Run this shell block from the workspace root with `DESK` set to a dedicated private directory outside the checkout and all mounts. A local operator can opt into running **only this block** in an external scheduler, for example hourly, with one run at a time, read-only access to the two reviewed inputs and no network or publication access. Keep the root and `reviewed/` read-only to the runner; allow writes only in `out/`. Nothing installs a schedule. Keep the queue private and alert the operator on failure; never log inputs or stdout.

```sh
set -eu
umask 077
: "${DESK:?set the private desk directory}"
IFS= read -r pin < "$DESK/reviewed/source.sha256"
tmp=$(mktemp "$DESK/out/queue.XXXXXX")
trap 'rm -f -- "$tmp"' EXIT
node --permission --allow-fs-read='*' scripts/feed-desk.ts queue --verified "$pin" \
  < "$DESK/reviewed/packet.json" > "$tmp"
mv -f -- "$tmp" "$DESK/out/pending.json"
```

`pending.json` holds `status: "pending"`, the input pin (`verified`), an event/status `queue` and a decision digest (`sha256`), not headlines. Match event IDs to the private packet. The same bytes give the same queue until a deadline passes. To advance the baseline after acceptance, have the source reviewer prepare another packet with the last accepted `current` as `previous` and issue a new pin. There is no hidden state.

- **new**: absent from `previous`. **unchanged**: identical row, even after a new check. **changed**: at least one row field changed, including a credit, priority or shorter deadline. This comparison is stricter than the reader’s update badge.
- **withdrawn**: omitted while still valid. **expired**: the deadline passed, whether omitted or present. Both stay out of the proposal. To withdraw everything explicitly, use a checked empty `current.items` against a nonempty previous edition. A first empty run or an entirely expired nonempty selection cannot produce an empty proposal.
- Keep the same event ID for a correction. The desk rejects moving a prior URL to another event, changing publication time or extending expiry for an existing event. Hold exceptional corrections for separate review. Only the supplied baseline is known: check earlier withdrawals, aliases and duplicate developments manually.

## Draft a geography and source-check exercise

For one new or substantively revised item, set `EVENT` to its exact event ID from the private queue. Only do this if permission also covers making a private learning draft. Use a fresh output name each time.

```sh
set -euC
umask 077
: "${DESK:?}" "${EVENT:?}"
IFS= read -r pin < "$DESK/reviewed/source.sha256"
node --permission --allow-fs-read='*' scripts/feed-desk.ts lesson --verified "$pin" "$EVENT" \
  < "$DESK/reviewed/packet.json" > "$DESK/out/lesson.new.json"
```

The pending draft pairs the unchanged original headline and citation with an English and Indonesian exercise. Open the `profile` fragment in the atlas. Check the place, the editor’s classification and the original UTC publication date. Neither the atlas nor the publication timestamp establishes the exact event location or time. The exercise does not translate or summarize the publisher’s text. Review both languages and the original source before considering any use.

A different country, classification, source, direct link or normalized title qualifies for review. A recheck, priority, credit or expiry edit alone does not. Missing, withdrawn, expired or unchanged stories are refused (exit 2). The place registry must match the reviewed bytes in `scripts/check-source.mjs`. Discard partial files after any error. Regenerate after a packet change and discard withdrawn or expired drafts and copies immediately.

`queueDigest` identifies the queue. The draft’s own `sha256` identifies the exercise and citation, not a publication decision. The draft is not a reader edition and cannot be passed to the proposal command as approval. Keep it private, outside Git, mounts and public builds. Adding a standalone lesson to the reader requires a separately reviewed source change.

## Human decision, not a release

Read both selections alongside the queue. Check the original evidence, relevance, corrections, omissions, grouping, kind, priority and country context. If anything changes, replace the packet, verify it again and rerun the queue. Otherwise record the exact queue digest, editor handle and actual UTC decision instant outside the checkout. Do **not** automatically extract a decision from the queue. The editor must supply `REVIEWED`, `REVIEWER` (2–40 ASCII letters, digits, `_` or `-`, starting alphanumeric) and `REVIEWED_AT` (UTC including milliseconds, at or after the check and no later than now).

```sh
set -euC
umask 077
: "${DESK:?}" "${REVIEWED:?}" "${REVIEWER:?}" "${REVIEWED_AT:?}"
IFS= read -r pin < "$DESK/reviewed/source.sha256"
node --permission --allow-fs-read='*' scripts/feed-desk.ts proposal --verified "$pin" \
  --reviewed "$REVIEWED" "$REVIEWER" "$REVIEWED_AT" < "$DESK/reviewed/packet.json" \
  > "$DESK/out/proposal.new.json"
```

Use a new private output path, never a live file. The reviewed digest must match the queue both at `REVIEWED_AT` and when the proposal runs. If a report expires in between, even one omitted from the new selection, review the new queue and record a new decision. An earlier review time cannot cover a later queue.

The CLI emits only the [validated reader edition](../packages/domain/src/updates.ts), preserving the original check time. No reviewer identity is authenticated or stored. Invalid input or a refused decision exits 2 with no JSON; discard the temporary output. Do not treat a previous queue as current after failure.

Publication and emergency withdrawal require the [separate operator procedure](updates.md#reader-contract). A queue cannot remove already served material. Stop serving revoked material promptly. Keep only authorized working copies for the shortest permitted period; purge packets, pins, queues, proposals and backups on withdrawal or retention expiry. If even the prior input may no longer be held, remove it and restart from `null` after manual reconciliation. Never restore an expired or withdrawn edition as a rollback.

Run `pnpm exec tsx --test tests/feed-desk.test.ts tests/updates.test.ts` for a synthetic CLI rehearsal and schema handoff.
