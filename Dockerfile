FROM node:22-bookworm-slim AS base

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    git \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable && corepack prepare pnpm@10.33.0 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
COPY apps ./apps
COPY workspace/.shadow ./workspace/.shadow
RUN mkdir -p workspace

RUN pnpm install --frozen-lockfile
RUN pnpm build

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV SHADOW_WORKSPACE=/app/workspace
ENV SHADOW_PROJECT_ROOT=/app
ENV SHADOW_UNRESTRICTED=true

EXPOSE 3000

WORKDIR /app/apps/web

CMD ["pnpm", "start"]
