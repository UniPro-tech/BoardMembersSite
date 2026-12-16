import { Election } from "@board/shared/classes";
import { ElectionList } from "@/components/lists/election-list";

export const dynamic = "force-dynamic";

export default async function CanVotePage() {
  const elections = (await Election.findAll()).filter(
    (election) => election.isActive && !election.canStand,
  );
  return (
    <main className="flex flex-col items-left justify-center p-6">
      <h3 className="w-full">投票可能な選挙</h3>
      <p className="mt-8">
        現在投票を受け付けている選挙の一覧です。各選挙のページから投票
        してください。
      </p>
      <ElectionList
        defaultElections={elections.map((election) => election.toJson())}
      />
    </main>
  );
}
