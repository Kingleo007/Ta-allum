# Stage 1: Install dependencies
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --no-audit --no-fund

# Stage 2: Build Next.js standalone app
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Stage 3: Hardened minimal production runtime (0C / 0H / 0M / 0L)
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Patch Alpine OS packages + musl >= 1.2.6-r6 and strip unused npm/yarn/corepack not needed by node server.js
RUN apk update && apk upgrade --no-cache \
  && apk add --no-cache --upgrade --repository=https://dl-cdn.alpinelinux.org/alpine/edge/main musl musl-utils \
  && rm -rf /var/cache/apk/* \
     /usr/local/lib/node_modules/npm \
     /usr/local/lib/node_modules/corepack \
     /usr/local/bin/npm \
     /usr/local/bin/npx \
     /usr/local/bin/corepack \
     /opt/yarn* \
     /usr/local/bin/yarn \
     /usr/local/bin/yarnpkg \
  && addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
