"use client";

import { useRouter } from "next/navigation";
import { postApi } from "../lib/api";

export function ActionButtons({ actionId }: { actionId: string }) {
  const router = useRouter();

  async function decide(decision: "approve" | "reject") {
    await postApi(`/api/agent-actions/${actionId}/${decision}`);
    router.refresh();
  }

  return (
    <div className="actions">
      <button className="approve" onClick={() => decide("approve")}>
        Approve
      </button>
      <button className="reject" onClick={() => decide("reject")}>
        Reject
      </button>
    </div>
  );
}
