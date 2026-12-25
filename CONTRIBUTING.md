# Contributing to Worlens

Use a small branch from `main`. For a behavior change, add a failing regression test first. Describe the user-visible change and the checks you ran. For UI changes include desktop and phone screenshots with the bundled demo, not personal data.

After the [setup](README.md#run-locally), run:

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
pnpm audit --audit-level high
```

On Linux, Playwright may need system libraries (`pnpm exec playwright install --with-deps chromium`). The browser suite starts its own loopback server on port 4173. Run `pnpm check:source` after staging: this checks the Git index, not unstaged edits. It rejects unexpected paths, binary content and changes to the demo digest. It does not replace review of source code, rights or Git history.

Do not submit third-party images, full feeds, private datasets, credentials, generated builds or personal packs. Explain the origin, terms, attribution and transformations of any proposed data change. Additions to the source inventory require deliberate review. Keep local-only files in `packs/` and never force-add them. For sensitive issues follow [SECURITY.md](SECURITY.md).
