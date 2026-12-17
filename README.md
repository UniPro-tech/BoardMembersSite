# BoardMembersSite

役員会選挙管理システムです。

## 機能

- **選挙管理**: 選挙の作成・編集・一覧表示
- **立候補**: 立候補の受付・候補者管理
- **投票**: 投票の実行・集計
- **議事録**: Discord ボット連携による議事録の収集・要約・保存・閲覧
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
apps/bot/          # ボット（議事録 Discord Bot）
packages/prisma/   # Prisma スキーマ・マイグレーション
packages/growi/    # Growi クライアント
packages/shared/   # 共有クラス
kustomizations/    # Kubernetes マニフェスト
```

## Discord Bot（議事録機能）

`apps/bot` は役員会の Discord フォーラムチャンネル内のスレッドを監視し、タグに応じて議事録を自動処理するボットです。

### 動作

| イベント                                          | 動作                                                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 新規スレッド作成                                  | タグ `保留・審議中` を付与                                                                |
| タグ `可決` / `否決` 追加                         | OpenRouter で会話ログを要約し GROWI に保存 → タグ `議事録生成中` を外し `レビュー待ち` に |
| タグ `レビュー待ち` 解除 + `公開` / `非公開` 追加 | GROWI ページを公開/非公開（GROWI のグループ権限は変更しない）                             |

### 環境変数ファイルの配置

`.env` はリポジトリルートに配置してください（`.gitignore` で除外済み、コミットされません）。
`apps/bot` の `dev` スクリプトは `../../.env`（リポジトリルートの `.env`）を参照します。

### 必要な環境変数（`.env`）

```
DISCORD_BOT_TOKEN=          # Discord ボットトークン
DISCORD_FORUM_CHANNEL_ID=   # 対象フォーラムチャンネル ID
OPENROUTER_API_KEY=         # OpenRouter API キー
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=google/gemini-2.0-flash-001
GROWI_BASE_URL=             # GROWI のベース URL
GROWI_ACCESS_TOKEN=            # GROWI API トークン
GROWI_MINUTE_PAGE_DIR=/役員会/議事録  # 議事録保存先ディレクトリ
GROWI_MINUTE_GRANT_GROUP_ID=  # 議事録ページに付与する GROWI グループ ID
```

### ボットに必要な権限

- `Guilds` / `Guild Messages` / `Message Content` インテント
- スレッドへのタグ付け・編集権限（`Manage Threads` 等）
- 対象フォーラムチャンネルのタグ `保留・審議中` / `可決` / `否決` / `議事録生成中` / `レビュー待ち` / `公開` / `非公開` が予め作成済みであること

### 起動

ローカル開発：

```bash
pnpm --filter @board/bot dev
```

Kubernetes へのデプロイ：

`kustomizations/base/bot-deploy.yaml` が `boardmembers-bot-secret` を参照するため、SealedSecret を作成し `kustomizations/base/secret.yaml` にある既存の `boardmembers-bot-secret` リソースを更新してください。（別の Secret リソースを追加し、`kustomization.yaml` の `resources` を書き換える必要はありません。）

```bash
# リポジトリルートで実行。実値はリポジトリルートの .env から読み込みます（.env はコミットされません）。
# 一時ファイルは mktemp で作成し、スクリプト終了時に trap で削除する（パーミッション漏洩を防ぐ）。
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT
# secret.yaml には boardmembers-secret や postgres-secret も含まれるため、
# 生成結果を一時ファイルに出力し、boardmembers-bot-secret の文書だけを置き換えます。
# --from-env-file は引用符を除去しないため、dotenv と同様に値の周囲の引用符・
# インラインコメント（# から）を解析したクリーンな値を一時ファイルに書き出してから
# Secret を生成します。引用符内の # は値の一部として保持します。
# ボットに必要なキーのみを抽出し、ダッシュボード用の認証シークレット等を Pod に持ち込まない。
grep -E '^(DISCORD_BOT_TOKEN|DISCORD_FORUM_CHANNEL_ID|OPENROUTER_API_KEY|OPENROUTER_BASE_URL|OPENROUTER_MODEL|GROWI_BASE_URL|GROWI_ACCESS_TOKEN|GROWI_MINUTE_PAGE_DIR|GROWI_MINUTE_GRANT_GROUP_ID|DATABASE_URL)=' .env | \
  sed -E 's/^[[:space:]]*//; s/[[:space:]]*$//' | \
  grep -v '^$' | \
  awk -F= '{
    key = $1
    val = substr($0, length($1) + 2)
    sub(/^[[:space:]]+/, "", val)
    if (val ~ /^".*"$/ || val ~ /^'"'"'.*'"'"'$/) {
      val = substr(val, 2, length(val) - 2)
    }
    sub(/[[:space:]]+#.*$/, "", val)
    print key "=" val
  }' > "$TMP_DIR/.env.clean"

kubectl create secret generic boardmembers-bot-secret -n boardmembers \
  --from-env-file="$TMP_DIR/.env.clean" \
  --dry-run=client -o yaml | \
kubeseal --controller-namespace sealed-secrets --controller-name sealed-secrets-controller \
  --format yaml > "$TMP_DIR/secret-bot.yaml"
```

生成した `$TMP_DIR/secret-bot.yaml` の `boardmembers-bot-secret` 文書を `kustomizations/base/secret.yaml` の同名文書と置き換え、`kubectl apply -k kustomizations/base` で適用してください。
適用後、ボットの Deployment を再起動して新しい Secret を反映してください。

kubectl rollout restart deployment boardmembers-bot -n boardmembers
