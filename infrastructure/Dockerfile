ARG NODE=node:26.15.1-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214
FROM ${NODE} AS dependencies
WORKDIR /app
RUN npm install -g --ignore-scripts --no-audit --no-fund pnpm@12.15.0
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/server/package.json apps/server/
COPY apps/worker/package.json apps/worker/
COPY packages/contracts/package.json packages/contracts/
COPY packages/database/package.json packages/database/
COPY packages/providers/package.json packages/providers/
RUN pnpm --filter @worlens/worker... --filter @worlens/server... install --prod --frozen-lockfile --ignore-scripts

FROM ${NODE}
WORKDIR /app
COPY --from=dependencies /app/ ./
COPY --chown=node:node apps/ apps/
COPY --chown=node:node packages/ packages/
COPY --chown=node:node out/ out/
COPY LICENSE NOTICE THIRD_PARTY_NOTICES.md ./
RUN install -d -o node -g node -m 0750 /var/lib/worlens-indicators
USER node