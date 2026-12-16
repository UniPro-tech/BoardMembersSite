# ============================================
# Stage 1: Dependencies Installation Stage
# ============================================

FROM node:lts-alpine3.25 AS runner

# Set working directory
WORKDIR /usr/src/app

# Enable corepack for pnpm
RUN corepack enable

# Copy root package files for workspace resolution
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./

# Copy dashboard package.json
COPY packages/prisma/package.json ./packages/prisma/package.json

# Copy workspace packages needed by dashboard
COPY packages/prisma ./packages/prisma

# Install project dependencies with frozen lockfile for reproducible builds
RUN pnpm install --no-frozen-lockfile

ENV NODE_ENV=production

USER node

CMD [ "sh", "-c", "pnpm run db:migrate:deploy" ]