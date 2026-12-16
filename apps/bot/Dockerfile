FROM node:20-alpine

WORKDIR /app

# pnpm をインストール（packageManager フィールドと揃える）
RUN corepack enable && corepack prepare pnpm@12.29.0 --activate

# monorepo 全体をコピー（ワークスペース間依存の解決と Prisma クライアント生成に必要）
COPY . .

RUN pnpm install --frozen-lockfile
# @board/prisma/client の生成（Prisma CLI は devDependencies に含まれる）
RUN pnpm --filter @board/prisma db:types:generate

WORKDIR /app/apps/bot

ENV NODE_ENV=production

# .env は実行時に注入する（コミット・含めない）
CMD ["pnpm", "start"]
