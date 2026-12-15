# ============================================
# Stage 1: Dependencies Installation Stage
# ============================================

FROM node:24-slim AS dependencies

# Enable corepack for pnpm
RUN corepack enable

# Set working directory
WORKDIR /app

# Copy root package files for workspace resolution
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./

# Copy dashboard package.json
COPY apps/dashboard/package.json ./apps/dashboard/package.json

# Copy workspace packages needed by dashboard
COPY packages/prisma ./packages/prisma
COPY packages/shared ./packages/shared

# Install project dependencies with frozen lockfile for reproducible builds
RUN pnpm install --no-frozen-lockfile

# ============================================
# Stage 2: Build Next.js application in standalone mode
# ============================================

FROM node:20-slim AS builder

# Enable corepack for pnpm
RUN corepack enable

# Set working directory
WORKDIR /app

# Copy project dependencies from dependencies stage
COPY --from=dependencies /app/node_modules ./node_modules

# Copy workspace config files for pnpm workspace resolution
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./

# Copy application source code
COPY apps/dashboard ./apps/dashboard

# Copy workspace packages needed by dashboard
COPY packages/prisma ./packages/prisma
COPY packages/shared ./packages/shared

# Re-install to rebuild workspace symlinks (next, etc.)
RUN pnpm install --no-frozen-lockfile

ENV DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy"

ENV NODE_ENV=production

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
# ENV NEXT_TELEMETRY_DISABLED=1

# Build Next.js application
RUN pnpm --filter @board/dashboard run build

# ============================================
# Stage 3: Run Next.js application
# ============================================

FROM node:24-slim AS runner

# Enable corepack for pnpm
RUN corepack enable

# Set working directory
WORKDIR /app

# Set production environment variables
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Copy production assets
COPY --from=builder --chown=node:node /app/apps/dashboard/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown node:node .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=node:node /app/apps/dashboard/.next/standalone ./

# If you want to persist the fetch cache generated during the build so that
# cached responses are available immediately on startup, uncomment this line:
# COPY --from=builder --chown=node:node /app/apps/dashboard/.next/cache ./.next/cache

# Copy the Prisma schema to migrate
COPY --from=builder --chown=node:node /app/packages/prisma/prisma ./packages/prisma/prisma
COPY --from=builder --chown=node:node /app/packages/prisma/prisma.config.ts ./packages/prisma/prisma.config.ts
COPY --from=builder --chown=node:node /app/pnpm-workspace.yaml ./pnpm-workspace.yaml
RUN pnpm add prisma --workspace-root
RUN chmod -R 777 /app/node_modules

# Switch to non-root user for security best practices
USER node

# Expose port 3000 to allow HTTP traffic
EXPOSE 3000

# Start Next.js standalone server with pnpm
CMD ["sh", "-c", "pnpm dlx prisma migrate deploy --schema packages/prisma/prisma/schema.prisma && node server.js"]
