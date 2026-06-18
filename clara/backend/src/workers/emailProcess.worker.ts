import { Worker } from "bullmq";
import { prisma } from "../lib/prisma";
import { redisConnectionOptions } from "../lib/redis";

export const emailProcessWorker = new Worker(
  "email-process",
  async (job) => {
    const emailId = job.data.emailId as string | undefined;

    if (!emailId) {
      return { skipped: true, reason: "Missing emailId" };
    }

    // TODO: Replace placeholder rules with Gmail import plus AI classification.
    const email = await prisma.email.findUnique({ where: { id: emailId } });
    if (!email) {
      return { skipped: true, reason: "Email not found" };
    }

    const subject = email.subject.toLowerCase();
    const classification = subject.includes("interview")
      ? "INTERVIEW_INVITE"
      : subject.includes("assessment")
        ? "ASSESSMENT"
        : subject.includes("unfortunately") || subject.includes("rejected")
          ? "REJECTION"
          : "UNKNOWN";

    await prisma.email.update({
      where: { id: email.id },
      data: {
        classification,
        isImportant: classification !== "UNKNOWN"
      }
    });

    return { emailId, classification };
  },
  { connection: redisConnectionOptions }
);
