"use client";

import type { Prisma } from "@board/prisma";
import type { ElectionDTO } from "@board/shared/classes";
import { UserRoundPlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CreateElectionButton from "@/components/buttons/create-election";
import { ElectionItem } from "@/components/items/election-item";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ItemGroup } from "@/components/ui/item";
import { useSession } from "@/libs/auth-client";
import SearchHeader from "./search-header";
import { searchElection } from "./server/searchAction";

export function ElectionList({
  defaultElections,
}: {
  defaultElections: ElectionDTO[];
}) {
  const [andSearchQuery, setAndSearchQuery] = useState<
    Prisma.ElectionWhereInput[]
  >([]);
  const [orSearchQuery, setOrSearchQuery] = useState<
    Prisma.ElectionWhereInput[]
  >([]);
  const [elections, setElections] = useState<ElectionDTO[]>(defaultElections);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      // 検索条件が未指定のときは、ページコンポーネントから渡された
      // defaultElections（すでに立候補・投票状態で絞り込まれているなど）を
      // そのまま表示する。検索時だけサーバーから取得し直す。
      if (andSearchQuery.length === 0 && orSearchQuery.length === 0) {
        if (active) setElections(defaultElections);
        return;
      }
      const res = await searchElection(andSearchQuery, orSearchQuery);
      if (active) setElections(res);
    };
    fetchData();
    return () => {
      active = false;
    };
  }, [andSearchQuery, orSearchQuery, defaultElections]);

  const { data: session } = useSession();

  const _router = useRouter();

  return (
    <Card className="mt-10 max-w-6xl">
      <SearchHeader
        setAndSearchQuery={setAndSearchQuery}
        setOrSearchQuery={setOrSearchQuery}
      />
      <CardContent>
        {elections.length > 0 ? (
          <ItemGroup className="w-full">
            {elections.map((election) => (
              <ElectionItem election={election} key={election.id} />
            ))}
          </ItemGroup>
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UserRoundPlusIcon size={20} className="size-8" />
              </EmptyMedia>
              <EmptyTitle>該当の選挙が見つかりません。</EmptyTitle>
              <EmptyDescription>
                検索結果に当てはまる選挙が見つかりませんでした。
              </EmptyDescription>
            </EmptyHeader>
            {session?.user.role === "admin" && <CreateElectionButton />}
          </Empty>
        )}
      </CardContent>
    </Card>
  );
}
