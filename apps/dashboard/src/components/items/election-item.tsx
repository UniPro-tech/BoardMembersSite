import type { ElectionDTO } from "@board/shared/classes";
import { VoteIcon } from "lucide-react";
import Link from "next/link";
import ElectionStatusTip from "@/components/badges/election-status";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

export function ElectionItem({ election }: { election: ElectionDTO }) {
  return (
    <Link href={`/elections/${election.id}`}>
      <Item variant={"outline"}>
        <ItemMedia variant="icon">
          <VoteIcon size={8} className="size-8" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="flex flex-row w-full text-base font-semibold">
            <div className="grow">{election.title}</div>
            <ElectionStatusTip election={election} />
          </ItemTitle>
          <ItemDescription>{election.description}</ItemDescription>
        </ItemContent>
      </Item>
    </Link>
  );
}
