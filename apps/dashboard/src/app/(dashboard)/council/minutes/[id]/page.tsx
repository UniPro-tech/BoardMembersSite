import { prisma } from "@board/prisma/client";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const dynamic = "force-dynamic";

export default async function CouncilMinuteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!id) {
    notFound();
  }
  const minute = await prisma.minute.findUnique({
    where: { id },
  });

  if (!minute) {
    notFound();
  }

  return (
    <main className="flex flex-col gap-4 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-h3 font-bold">{minute.title}</h1>
        <p className="text-sm text-muted-foreground">
          {new Date(minute.createdAt).toLocaleString("ja-JP", {
            timeZone: "Asia/Tokyo",
          })}
        </p>
      </div>
      {minute.content ? (
        <div className="prose max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {minute.content}
          </ReactMarkdown>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">内容はありません。</p>
      )}
      {minute.discordThreadUrl && (
        <a
          href={minute.discordThreadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-muted-foreground hover:underline"
        >
          スレッドで読む
        </a>
      )}
    </main>
  );
}
