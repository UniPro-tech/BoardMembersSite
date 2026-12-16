import { Election } from "@board/shared/classes";
import Link from "next/link";
import { ElectionItem } from "@/components/items/election-item";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemGroup } from "@/components/ui/item";

export const dynamic = "force-dynamic";

function ElectionSection({
  title,
  description,
  elections,
}: {
  title: string;
  description: string;
  elections: Election[];
}) {
  return (
    <Card className="mt-6 max-w-6xl w-full">
      <CardHeader>
        <CardTitle className="text-lg font-bold">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>
        {elections.length > 0 ? (
          <ItemGroup className="w-full">
            {elections.map((election) => (
              <ElectionItem key={election.id} election={election.toJson()} />
            ))}
          </ItemGroup>
        ) : (
          <p className="text-sm text-muted-foreground">
            該当する選挙はありません。
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default async function Home() {
  const elections = await Election.findAll();
  const now = new Date();

  const voteable = elections.filter((election) => election.isActive);
  const standable = elections.filter((election) => election.canStand);
  const scheduled = elections.filter((election) => election.startAt > now);

  return (
    <main className="flex flex-col gap-4 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-lg font-bold">ダッシュボード</h1>
        <p className="text-muted-foreground">
          ようこそ、選挙管理システムへ！サイドバーから操作を選択してください。
        </p>
      </div>
      <ElectionSection
        title="投票可能な選挙"
        description="現在投票を受け付けている選挙です。"
        elections={voteable}
      />
      <ElectionSection
        title="立候補可能な選挙"
        description="現在立候補を受け付けている選挙です。"
        elections={standable}
      />
      <ElectionSection
        title="予定されている選挙"
        description="まだ開始していない選挙です。"
        elections={scheduled}
      />
      <div className="mt-6">
        <Link
          href="/elections/list"
          className="text-xs text-muted-foreground underline-offset-4 hover:text-primary"
        >
          選挙一覧を見る
        </Link>
      </div>
    </main>
  );
}
