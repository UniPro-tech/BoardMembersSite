import { getPageById, InitializeGrowiApiClient } from "@board/growi/client";
import { prisma } from "@board/prisma/client";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const statusLabel = {
  draft: "下書き",
  generating: "要約中",
  review: "レビュー待ち",
  published: "公開",
  unpublished: "非公開",
} as const;

const statusVariant = {
  draft: "secondary",
  generating: "secondary",
  review: "outline",
  published: "default",
  unpublished: "destructive",
} as const;

export const dynamic = "force-dynamic";

// GROWI クライアント初期化（GROWI 連携が有効な場合のみ）。
// next build 時など env が未設定の場合は初期化をスキップし、
// 実行時に getPageById が失敗しても安全側（表示を維持）に倒す。
let growiInitialized = false;
const ensureGrowiInitialized = () => {
  if (growiInitialized) return;
  if (!process.env.GROWI_BASE_URL || !process.env.GROWI_API_TOKEN) return;
  InitializeGrowiApiClient({
    appName: "boardmembers",
    baseURL: process.env.GROWI_BASE_URL,
    token: process.env.GROWI_API_TOKEN,
  });
  growiInitialized = true;
};

export default async function CouncilMinutesPage() {
  ensureGrowiInitialized();
  const minutes = await prisma.minute.findMany({
    where: { status: { in: ["published", "review"] } },
    orderBy: { createdAt: "desc" },
  });

  // GROWI で完全削除されたページを一覧から除外する
  const validMinutes = await Promise.all(
    minutes.map(async (minute) => {
      if (!minute.growiPageId) return minute;
      try {
        const page = await getPageById(minute.growiPageId);
        // GROWI でページが削除済み（status: "deleted" または page が null） → 一覧から除外
        if (
          !page?.page ||
          page.page._id == null ||
          page.page.status === "deleted"
        ) {
          return null;
        }
        return minute;
      } catch (error: unknown) {
        const err = error as {
          status?: number;
          response?: { status?: number };
          data?: { status?: number };
        };
        // 404 / 410 = GROWI 側でページが削除済み → 一覧から除外
        const status =
          err?.status ?? err?.response?.status ?? err?.data?.status;
        if (status === 404 || status === 410) {
          return null;
        }
        // GROWI クライアント未初期化（env未設定）やネットワークエラー等は
        // 判定不能のため、安全側に倒して表示する（ログ出力で監視）
        console.error(
          `[minutes] GROWI ページ確認に失敗（表示を維持）: growiPageId=${
            minute.growiPageId
          }, error=${String(error)}`,
        );
        return minute;
      }
    }),
  );
  const filteredMinutes = validMinutes.filter(
    (m): m is NonNullable<typeof m> => m !== null,
  );

  return (
    <main className="flex flex-col gap-4 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-h3 font-bold">議事録一覧</h1>
        <p className="text-muted-foreground">
          Discord ボットで収集・要約した役員会議事録です。
        </p>
      </div>
      {filteredMinutes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          議事録はまだありません。
        </p>
      ) : (
        <div className="space-y-3">
          {filteredMinutes.map((minute) => (
            <Card key={minute.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Link
                  href={`/council/minutes/${minute.id}`}
                  className="flex items-center gap-2"
                >
                  <CardTitle className="text-sm font-semibold">
                    {minute.title}
                  </CardTitle>
                </Link>
                <Badge
                  variant={
                    statusVariant[minute.status as keyof typeof statusVariant]
                  }
                >
                  {statusLabel[minute.status as keyof typeof statusLabel]}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-2">
                {minute.content ? (
                  <p className="text-sm text-muted-foreground line-clamp-2 overflow-hidden">
                    {minute.content.slice(0, 200)}…
                  </p>
                ) : null}
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {minute.discordThreadUrl && (
                    <a
                      href={minute.discordThreadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      スレッドで読む
                    </a>
                  )}
                  <span>
                    作成:{" "}
                    {new Date(minute.createdAt).toLocaleString("ja-JP", {
                      timeZone: "Asia/Tokyo",
                    })}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
