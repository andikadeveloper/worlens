# Reporting a security issue

Use **Security → Report a vulnerability** on GitHub if available. Otherwise, open a minimal issue asking `@andikadeveloper` for a private channel. Share reproduction details only after you have that channel.

**Keep exploit details, private packs, secrets, logs and personal information out of public issues.** Only the current `main` branch is maintained.

## Local safety

- The [optional service](docs/self-hosting.md) needs a dedicated database cluster, separate administrator, writer and reader credentials, and a private network. Do not publish PostgreSQL or Docker ports. Keep the web listener on loopback behind a trusted reverse proxy. Never attach backups, expanded Compose configuration or provider responses to a report.

- Keep development and local preview servers on loopback. Never expose them to the network. The optional [access-controlled preview](atlas/README.md) requires its own protected setup.
- Treat every [event pack](docs/event-packs.md) as untrusted. Validation checks the file format, not a claim or publisher. Inspect the displayed hostname before following a link. Keep personal packs outside the checkout or in ignored `packs/`.
- Anyone sharing your browser profile can see saved data. Other pages on the same origin can access local storage. Check [learning progress](docs/study.md#privacy-and-reset) and [saved views](docs/pages.md#reading-guides-and-local-feedback) before handing over a device.
