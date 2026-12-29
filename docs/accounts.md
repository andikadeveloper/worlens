# Optional account sync for a self-hosted atlas

Reading, local settings and offline use need no account. This is a separate, opt-in Node process, not part of [the read service](self-hosting.md), its Compose stack, the worker, Pages or the standalone file. Leave it off unless you operate your own HTTPS origin, identity provider and private database. Do not mount the checkout as a web root. No data migration or background uploads.

**You → Check account** shows how many follows, saved and hidden stories the account copy contains before you decide which copy to replace. These are counts of stored entries, including any no longer in this edition. The summary clears when you leave or hide the tab. Checking does not upload anything.

**Kamu → Periksa akun** menampilkan jumlah ikutan, cerita tersimpan dan cerita tersembunyi di akun, termasuk entri yang sudah tidak ada di edisi ini. Ringkasan hilang saat kamu meninggalkan halaman atau menyembunyikan tab. Pemeriksaan tidak mengunggah apa pun.

## Browser contract

Only on an explicit reader action, fetch **`/api/account/v1/profile`** with no query, `mode: 'same-origin'`, `credentials: 'same-origin'`, `redirect: 'error'` and `cache: 'no-store'`. No service-worker caching. Use `Content-Type: application/json` on both writes. Set `referrerPolicy: 'origin'` on these requests so the browser can supply `Origin` on writes without sharing the reader’s path or query. Normally it also sends `Sec-Fetch-Site: same-origin` on all three. No identity, redirect or custom CSRF header from JavaScript. No CORS. GET requires either the exact configured Origin or, if absent, same-origin Fetch Metadata. A different Host, Origin or fetch site fails closed.

| Method | JSON request                                                                              | 200 response                                                                          |
| ------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| GET    | None                                                                                      | `{ "version": 0, "profile": null }` if absent, otherwise the live version and profile |
| PUT    | `{ "version": 0, "profile": … }` for creation; supply the current version for replacement | New version and complete profile                                                      |
| DELETE | `{ "version": … }`                                                                        | `{ "version": 0, "profile": null }`                                                   |

Use each field name only once, including inside `profile`. Write `version` as `0` or a positive safe integer in decimal digits, without a sign, fraction or exponent. The listener rejects ambiguous JSON with `400` before consuming a creation check or changing a row, even if a fractional value would round to the current version.

The reader confirms an operation only on **HTTP 200** with `Content-Type: application/json` and the complete `version` and `profile` response above. `202 Accepted` does not confirm deletion. The reader decodes UTF-8 strictly and accepts at most 65,551 response bytes: a full 64 KiB request can grow by 15 bytes when the server replaces `0` with a 16-digit revision.

A profile has exactly these fields. Each list has at most 256 distinct entries; country codes are three uppercase letters, including country entries in `following`. Region follows use `region-` before the region ID. Other IDs match `^[a-z0-9][a-z0-9-]{0,95}$`. These are syntax checks, not a catalog lookup. Level is `""`, `"beginner"`, `"intermediate"` or `"advanced"`. Send at most 64 KiB of uncompressed UTF-8 JSON, including the envelope.

```json
{
  "topics": ["oil"],
  "countries": ["IDN"],
  "regions": ["asia"],
  "formats": ["explainer"],
  "level": "beginner",
  "following": ["nickel"],
  "saved": ["story-123"],
  "hidden": []
}
```

The reader checks the profile and the byte size of the complete request before uploading. If it exceeds 64 KiB, the reader sends no PUT. Signing in never uploads preferences.

If the reader blocks an oversized upload or the server returns `413`, reduce the preferences in this tab. In **You** (**Kamu**), you can remove saved stories or follows, choose **Restore hidden stories** (**Tampilkan lagi cerita tersembunyi**) to clear the entire hidden list, or select fewer options in **Edit interests** (**Ubah minat**). You can also remove unavailable interests there. Apply interest changes with **Show my feed** (**Lihat berandaku**), then return to **You**. Choose **Check account** (**Periksa akun**) again before deciding whether to upload.

An upload is confirmed only if the response has a new positive version and matches the preferences sent when you chose to upload. If you edit this tab while waiting, the reader keeps those newer changes and tells you they were not uploaded. Upload again only if you want to include them.

To restore a copy, the reader makes a fresh GET and applies only the new response with the same positive version. If the session has ended or the account copy changed or disappeared, the reader leaves this tab alone. If you edit preferences in this tab while the restore is pending, the reader discards the response and asks you to check the account again. Neither operation updates the saved browser copy.

For creation only, return the `X-Worlens-Create` response header from a fresh empty GET in the PUT request. It is not authentication. This random, owner-bound check prevents a different signed-in reader with no saved row from receiving the first reader’s upload. The listener retains checks for up to 1,024 subjects in process memory. They expire after five minutes of elapsed time regardless of wall clock changes, on successful mutation or on restart. The listener discards expired checks when validating them or on the next empty GET. A valid creation attempt consumes its check **before** the database call, even if the call fails. A write invalidates outstanding reads for that subject; overlapping requests during the write get `409` rather than a stale ticket. Run one listener; recheck after a conflict. Never persist or log this header. The reader clears pending actions on page hide and tab backgrounding; check again after signing in. Deleting a copy requires a new check before creating another one.

A live version is a random positive safe integer unique among live records. Compare it only for equality. Every write checks the authenticated owner and expected version in one SQL statement. `0` never replaces or removes a live row. Deletion removes the entire row, including its owner key; there is no history or tombstone. A subsequent creation gets a fresh random version, not a restarted counter. `0` cannot distinguish two absent profiles: clear pending operations on sign-in/out, ask before creating a copy, and never queue or replay a write automatically.

Handle `401` as signed out, `409` as stale, `403` as a rejected origin, `400/415` as an invalid request and `413` as an oversized request. For `403`, check the atlas address and the proxy’s origin settings. For `5xx`, network failures or an incomplete success response, the reader cannot confirm the outcome. Do not assume error pages are JSON or retry an uncertain commit. No sign-in redirects from the API.

After a rejection or an uncertain result, the tab and the saved browser copy stay unchanged. Choose **Check account** (**Periksa akun**) again, then decide whether to save, restore or delete. The reader never replays the previous action.

**Sign out** in **You** needs no account check and remains available during profile storage outages and after deletion. **Navigate**, don't fetch, to `GET /account/login` and `GET /account/logout` with no arguments. Logout clears the proxy session, not the profile, browser data or upstream SSO session. On a shared machine also end the provider session.

## Provision a dedicated database and listener

Use the repository's Node and pnpm versions with frozen dependencies installed. On a **fresh separate PostgreSQL 17 cluster** on IPv4 loopback, require SCRAM and restrict access to the service user. Do not reuse the atlas database or credentials. As the administrator of that new cluster, with `psql` and `createdb` pointed only at it:

```sh
set -eo pipefail
createdb worlens_accounts
node apps/server/src/account-schema.ts | psql -X -v ON_ERROR_STOP=1 -d worlens_accounts
psql -X -d worlens_accounts -c '\password wl_account'
```

The one-time migration revokes public access and creates the `accounts` schema and restricted `wl_account` login. Supply its unique generated password through the process manager as `WL_ACCOUNT_PASSWORD`, never as an argument or a checked-in file. Use a clean environment without inherited PG, tracing or debug settings. The service uses the database workspace's installed `pg` driver. No provider keys belong in it.

On Linux create a dedicated service user `wl-account` with primary group `wl-proxy`. The **only** other member must be the dedicated NGINX worker. Ensure no other process, container, shared web host or ACL has that group's access. In a trusted, non-writable parent, provision the runtime directory on each boot as root:

```sh
install -d -o wl-account -g wl-proxy -m 0750 /run/wl-account
```

Run from the repository root as `wl-account`, not root. Example non-secret settings (substitute your HTTPS origin, exact issuer and database port):

```sh
export WL_ACCOUNT_ORIGIN=https://atlas.example.org
export WL_ACCOUNT_ISSUER=https://id.example.org/realms/atlas
export WL_ACCOUNT_SOCKET=/run/wl-account/profile.sock
export WL_ACCOUNT_PORT=5432
node apps/server/src/accounts.ts
```

There is no TCP listener. The dedicated Unix socket (`0660`) is the trust boundary: **a process with socket access can assert an identity**. Never relay arbitrary requests to it. Missing settings, an unsafe directory or a socket collision prevent startup. Stop with SIGTERM; after a crash verify the owner process is gone before manually clearing a stale socket.

## Authenticate at the reverse proxy

Example: NGINX with `http_auth_request_module` and oauth2-proxy v7 in generic OIDC mode, both under operator control. Use one fixed issuer (for example a self-hosted identity broker offering Google, Apple or verified email). Configure those methods at the broker, not in Worlens. Register a confidential authorization-code client, PKCE S256 and only `https://atlas.example.org/oauth2/callback` as redirect URI. Require normal issuer, audience, signature, nonce, state, expiry and verified-email checks. No token bypass or alternative issuers. Supply `OAUTH2_PROXY_CLIENT_ID`, `OAUTH2_PROXY_CLIENT_SECRET` and a strong independent `OAUTH2_PROXY_COOKIE_SECRET` privately to oauth2-proxy only. Bind its local port exclusively on a dedicated host; protect it from untrusted local processes and external traffic.

```sh
oauth2-proxy --provider=oidc --oidc-issuer-url=https://id.example.org/realms/atlas \
  --redirect-url=https://atlas.example.org/oauth2/callback --code-challenge-method=S256 \
  --insecure-oidc-skip-nonce=false --scope='openid email profile' --email-domain='*' \
  --http-address=127.0.0.1:4180 --upstream=static://202 --set-xauthrequest=true \
  --cookie-name=__Host-wl --cookie-path=/ --cookie-secure=true --cookie-httponly=true \
  --cookie-samesite=lax --cookie-expire=1h --cookie-refresh=0 \
  --request-logging=false --auth-logging=false --standard-logging=false
```

The wildcard admits all verified users allowed by this issuer; narrow as needed. Require the authenticated `/oauth2/auth` response's `X-Auth-Request-User` to be exactly the immutable, non-reassigned OIDC `sub` for this issuer, **not** an email or display name. Check this mapping with your installed version before enabling. Use opaque broker subjects matching `^[a-zA-Z0-9._:@|-]{1,255}$`. Do not deploy if a mapping, group boundary or issuer cannot be guaranteed.

Place the following in a dedicated HTTPS server with a valid certificate and `server_name atlas.example.org;`. Reject unknown virtual hosts. No inherited auth redirects, CORS, caching, debugging or request capture. Preserve other required security headers in this server. Configure rate limits at the edge. The API location discards incoming headers and sets the subject solely from a successful internal session check. Never use `$http_x_worlens_subject` or a public identity header. Keep the existing atlas upstream private.

```nginx
# Inside the TLS server for atlas.example.org (443), with no inherited
# sign-in error_page redirects. Keep this origin dedicated to the atlas.
if ($http_host != atlas.example.org) { return 403; }
access_log off;
error_log /dev/null emerg;
proxy_cache off;
add_header Cache-Control "private, no-store" always;
add_header Referrer-Policy no-referrer always;

# Defaults for the four OIDC proxy locations only. Do not pass client
# forwarding, authorization, subject or redirect headers to the verifier.
proxy_pass_request_headers off;
proxy_set_header Host atlas.example.org;
proxy_set_header X-Forwarded-Proto https;
proxy_set_header Cookie $http_cookie;

location = /_account_verify {
    internal;
    proxy_method GET;
    proxy_pass_request_body off;
    proxy_set_header Content-Length "";
    proxy_set_header Host atlas.example.org;
    proxy_set_header X-Forwarded-Proto https;
    proxy_set_header Cookie $http_cookie;
    proxy_pass http://127.0.0.1:4180/oauth2/auth;
}
location = /api/account/v1/profile {
    client_max_body_size 64k;
    client_body_buffer_size 64k;
    proxy_buffering off;
    auth_request /_account_verify;
    auth_request_set $wl_subject $upstream_http_x_auth_request_user;
    proxy_pass_request_headers off;
    proxy_set_header Host atlas.example.org;
    proxy_set_header X-Worlens-Subject $wl_subject;
    proxy_set_header X-Worlens-Create $http_x_worlens_create;
    proxy_set_header Origin $http_origin;
    proxy_set_header Sec-Fetch-Site $http_sec_fetch_site;
    proxy_set_header Content-Type $http_content_type;
    proxy_set_header Content-Encoding $http_content_encoding;
    proxy_pass http://unix:/run/wl-account/profile.sock;
}
location = /account/login {
    if ($request_method != GET) { return 405; }
    if ($http_sec_fetch_site != same-origin) { return 403; }
    if ($http_sec_fetch_mode != navigate) { return 403; }
    if ($args != "") { return 400; }
    proxy_pass http://127.0.0.1:4180/oauth2/start?rd=/;
}
location = /account/logout {
    if ($request_method != GET) { return 405; }
    if ($http_sec_fetch_site != same-origin) { return 403; }
    if ($http_sec_fetch_mode != navigate) { return 403; }
    if ($args != "") { return 400; }
    proxy_pass http://127.0.0.1:4180/oauth2/sign_out?rd=/;
}
location = /oauth2/callback {
    if ($request_method != GET) { return 405; }
    proxy_pass http://127.0.0.1:4180/oauth2/callback;
}
location ^~ /oauth2/ { return 404; }
location ^~ /account/ { return 404; }
location ^~ /api/account/ { return 404; }
location / {
    proxy_pass_request_headers on;
    proxy_set_header Host atlas.example.org;
    proxy_set_header Cookie "";
    proxy_set_header X-Worlens-Subject "";
    proxy_pass http://127.0.0.1:3080;
}
```

## Verify before enabling

Run `nginx -t` against the assembled configuration. In an isolated deployment, verify an unsigned same-origin request with an invented identity header returns **401 without Location**, a valid session cannot select another subject via headers, and a cross-site write fails. Exercise login, explicit save, load in a second session, stale conflict, delete, logout and return to guest mode. Check database and proxy outages independently. Keep profile requests and OIDC responses out of logs, caches and telemetry, including upstream logs. Restrict PostgreSQL statement and parameter logging. The owner key is a digest of issuer and subject, not anonymous data. Protect storage, restrict backups, disclose retention and ensure restores do not resurrect erased data. Deleting the synchronized profile does not delete a provider account.

For local checks from the repository root, no issuer or browser credentials are needed:

```sh
node --test tests/accounts.test.ts
WL_TEST_ACCOUNTS=1 node --test tests/accounts.test.ts
```

The second command requires local Docker Engine 28+ and the pinned PostGIS image from `compose.yaml` already present. It never pulls, uses a random container and loopback port with temporary storage, verifies removal and ignores existing databases. It exercises the real socket and PostgreSQL with synthetic proxy identities, **not** a live OIDC provider. The first command skips Docker. If interrupted externally, check for the specific abandoned `wl-accounts-` container before removing it; never prune unrelated resources.
