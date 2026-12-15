"use client";

import type { ElectionDTO } from "@board/shared/classes";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function StandCandidateButton({
  election,
}: {
  election: ElectionDTO;
}) {
  const router = useRouter();
  return (
    <Button
      size={"sm"}
      className={"px-6"}
      disabled={!election.canStand}
      onClick={() => {
        router.push(`/elections/${election.id}/candidates/stand`);
      }}
    >
      {election.canStand ? "立候補する" : "立候補期間外"}
    </Button>
  );
}
