import { Worker } from "bullmq";
import { prisma } from "../lib/prisma";
import { redisConnectionOptions } from "../lib/redis";

export const claraSupervisorWorker = new Worker(
  "clara-supervisor",
  async (job) => {
    const userId = job.data.userId as string | undefined;

    if (!userId) {
      return { skipped: true, reason: "Missing userId" };
    }

    const pendingActions = await prisma.agentAction.count({
      where: {
        userId,
        status: "PENDING_APPROVAL"
      }
    });

    if (pendingActions > 0) {
      await prisma.notification.create({
        data: {
          userId,
          type: "ACTION_REQUIRED",
          title: "Clara has actions waiting for approval",
          body: `${pendingActions} action${pendingActions === 1 ? "" : "s"} need your review.`
        }
      });
    }

    return { userId, pendingActions };
  },
  { connection: redisConnectionOptions }
);
