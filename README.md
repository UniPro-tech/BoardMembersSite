# BoardMembersSite

役員会選挙管理システムです。

## 機能

- **選挙管理**: 選挙の作成・編集・一覧表示
- **立候補**: 立候補の受付・候補者管理
- **投票**: 投票の実行・集計
- **議事録**: 議事録の閲覧（coming soon…）
  - 最近の議事録
  - 議事録一覧
  - パブリックコメント

## 技術スタック

- [Next.js](https://nextjs.org)
- [Bun](https://bun.sh)
- [Prisma](https://www.prisma.io)

## 開発サーバーの起動

```bash
bun dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

## プロジェクト構成

```
apps/dashboard/    # ダッシュボード（Next.js フロントエンド）
apps/bot/          # ボット
packages/prisma/   # Prisma スキーマ・マイグレーション
packages/growi/    # Growi クライアント
packages/shared/   # 共有クラス
kustomizations/    # Kubernetes マニフェスト
```

## デプロイ

Vercel へのデプロイを想定しています。

[Next.js deployment documentation](https://nextjs.org/docs/deployment)
