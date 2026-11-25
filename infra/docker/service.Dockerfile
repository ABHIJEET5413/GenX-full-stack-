FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
WORKDIR /app

FROM base AS deps
ARG SERVICE_DIR=apps/api-gateway
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages ./packages
COPY ${SERVICE_DIR}/package.json ./${SERVICE_DIR}/package.json
RUN pnpm install --frozen-lockfile --ignore-scripts

FROM deps AS build
ARG SERVICE_DIR=apps/api-gateway
COPY ${SERVICE_DIR} ./${SERVICE_DIR}
RUN pnpm --filter ./${SERVICE_DIR} build

FROM node:22-alpine AS runtime
RUN addgroup -S genx && adduser -S genx -G genx
WORKDIR /app
ENV NODE_ENV=production
ARG SERVICE_DIR=apps/api-gateway
COPY --from=build --chown=genx:genx /app ./
USER genx
WORKDIR /app/${SERVICE_DIR}
HEALTHCHECK --interval=15s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1:${PORT:-4000}/health/live || exit 1
CMD ["node", "--import", "tsx", "src/index.ts"]
