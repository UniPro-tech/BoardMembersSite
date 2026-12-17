import { getPageById, InitializeGrowiApiClient } from "@board/growi/client";
import { prisma } from "@board/prisma/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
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
        await getPageById(minute.growiPageId);
        return minute;
      } catch (error: unknown) {
        const err = error as {
          status?: number;
          response?: { status?: number };
        };
        // 404 = GROWI 側でページが削除済み → 一覧から除外
        if (err?.status === 404 || err?.response?.status === 404) {
          return null;
        }
        // その他のエラー（ネットワーク等）は安全側に倒して表示する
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
                <CardTitle className="text-sm font-semibold">
                  {minute.title}
                </CardTitle>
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
                  <div className="text-sm text-muted-foreground line-clamp-2 overflow-hidden">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {minute.content}
                    </ReactMarkdown>
                  </div>
                ) : null}
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {minute.growiPageUrl && (
                    <a
                      href={minute.growiPageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      GROWI で読む
                    </a>
                  )}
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
