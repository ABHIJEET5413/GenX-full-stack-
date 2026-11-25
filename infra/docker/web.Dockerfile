FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate
WORKDIR /app

FROM base AS build
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages ./packages
COPY apps/web ./apps/web
RUN pnpm install --frozen-lockfile --ignore-scripts && pnpm --filter @genx/web build

FROM node:22-alpine AS runtime
RUN addgroup -S genx && adduser -S genx -G genx
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=genx:genx /app ./
USER genx
WORKDIR /app/apps/web
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1:3000/ || exit 1
CMD ["npx", "next", "start", "-p", "3000"]
