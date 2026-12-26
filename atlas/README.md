# Preview operations

For the public atlas, follow [Run locally](../README.md#run-locally) or the [Community Pages runbook](../docs/pages.md). Neither needs operator files. The optional preview is a separate, single-process Node service. It is not a public API or a production identity provider.

## Prepare a private preview

Use a dedicated hostname behind a trusted HTTPS proxy. Rate-limit requests, disable caching and script transformations, and do not log request headers. Keep the loopback listener private. Store keys, configuration, logs and data outside the checkout and static export, readable only by the service account.

Treat the snapshot as **trusted code**, never as a user upload. Independently validate the data, review the source tree and confirm redistribution rights. A matching digest pins bytes, not meaning, safety or permission. The gzip payload is a UTF-8 JSON tuple: topology, world crude totals, profiles, metric catalog, passage definitions and source links. See [the bundled version](demo.mjs) for the additional trade flows and historical series. `buildAtlas()` without arguments always uses the bundled sample.

Prepare an operator JSON object:

| Field         | Value                                                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `port`        | Available loopback port, integer 1024–65535.                                                                                                      |
| `keys`        | Nonempty array of random 32-byte access keys, each written as 64 lowercase hexadecimal characters.                                                |
| `snapshot`    | Absolute path to the reviewed gzip file.                                                                                                          |
| `sha256`      | Expected SHA-256 of the **compressed** bytes, in lowercase hex.                                                                                   |
| `storyOrigin` | Optional. Only `http://127.0.0.1:4311` is accepted. Use a different listener port and verify the local stories reader. Omit to disable reporting. |

## Start and verify

```sh
node scripts/preview.mjs /absolute/path/to/operator.json
```

1. Start on a fresh port. Check `/readyz` for HTTP 204, `/` for the public demo and `/preview/` for the sign-in form without a session.
2. Deliver a key over a secure channel. Sign in at `/preview/`, then check country selection, return navigation, filtering and sources on mobile and desktop. If reporting is enabled, check the actual stories request. The service fetches only the fixed stories route by GET and does not forward browser cookies or arbitrary headers.
3. Sign out and confirm that `/preview/` requires access again. Keep the previous origin available for rollback. To retire a preview, stop its listener and tunnel.

## Access and revocation

Each sign-in creates a 12-hour `Secure`, `HttpOnly`, `SameSite=Strict` cookie. Restarting invalidates all sessions. Remove old keys **before** restarting to revoke access. There are no per-person identity checks. Authorized viewers receive a complete copy. Revocation cannot recall it.

For file-based sign-in, an operator may register the SHA-256 of the UTF-8 prefix `Worlens private preview v1:` followed immediately by the bytes of a **privately distributed** atlas HTML file. The browser computes this bearer key locally. Anyone with the file or derived key can sign in. Never use public or predictable files. Keep both files and keys out of URLs and Git. Do not distribute production data, exports, captures or operator configuration.
