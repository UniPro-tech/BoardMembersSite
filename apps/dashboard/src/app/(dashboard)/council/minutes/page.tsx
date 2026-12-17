import { prisma } from "@board/prisma/client";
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

export default async function CouncilMinutesPage() {
  const minutes = await prisma.minute.findMany({
    where: { status: { in: ["published", "review"] } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="flex flex-col gap-4 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-h3 font-bold">議事録一覧</h1>
        <p className="text-muted-foreground">
          Discord ボットで収集・要約した役員会議事録です。
        </p>
      </div>
      {minutes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          議事録はまだありません。
        </p>
      ) : (
        <div className="space-y-3">
          {minutes.map((minute) => (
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
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {minute.content.slice(0, 200)}…
                  </p>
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
