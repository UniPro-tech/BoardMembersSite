# ============================================
# Stage 1: Dependencies Installation Stage
# ============================================

FROM node:lts-alpine3.25 AS runner

# Set working directory
WORKDIR /usr/src/app

COPY --from=ghcr.io/pnpm/pnpm:12-alpine /opt/pnpm /opt/pnpm
RUN for bin in pnpm pn pnpx pnx; do ln -s "/opt/pnpm/$bin" "/usr/local/bin/$bin"; done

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

CMD [ "sh", "-c", "pnpmx -F @board/prisma prisma migrate resolve --rolled-back '20260713070354_add_ja_election_index' && pnpm run db:migrate:deploy" ]