# Production image of the client portal: the traced Next.js standalone server, run as a non-root user.
#   docker build --build-arg NEXT_PUBLIC_SITE_URL=https://pavex.example -t pavex-client-portal .
#   docker run -p 3000:3000 -e API_BASE_URL=http://gateway:8080 pavex-client-portal
# compose.yaml uses the "development" stage for local work with hot reload.
FROM node:22-alpine AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV NEXT_TELEMETRY_DISABLED=1

RUN corepack enable \
    && corepack prepare pnpm@11.22.0 --activate

WORKDIR /app

FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS development

COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 3000

CMD ["pnpm", "dev", "--hostname", "0.0.0.0"]

FROM base AS build

# The site's public address goes into canonical links, the sitemap and share cards, so it is fixed at build time.
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

FROM node:22-alpine AS runtime

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

WORKDIR /app

RUN addgroup -S -g 10001 pavex \
    && adduser -S -u 10001 -G pavex pavex

COPY --from=build --chown=pavex:pavex /app/public ./public
COPY --from=build --chown=pavex:pavex /app/.next/standalone ./
COPY --from=build --chown=pavex:pavex /app/.next/static ./.next/static

USER pavex

EXPOSE 3000

# API_BASE_URL (the gateway) and GOOGLE_CLIENT_ID are read by the server at runtime.
CMD ["node", "server.js"]
