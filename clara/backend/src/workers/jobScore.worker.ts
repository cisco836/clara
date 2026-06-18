import { Worker } from "bullmq";
import { prisma } from "../lib/prisma";
import { redisConnectionOptions } from "../lib/redis";

export const jobScoreWorker = new Worker(
  "job-score",
  async (job) => {
    const jobId = job.data.jobId as string | undefined;

    if (!jobId) {
      return { skipped: true, reason: "Missing jobId" };
    }

    const targetJob = await prisma.job.findUnique({
      where: { id: jobId },
      include: { skills: true }
    });

    if (!targetJob) {
      return { skipped: true, reason: "Job not found" };
    }

    const firstUser = await prisma.user.findFirst({
      include: { userSkills: true }
    });

    const userSkills = new Set(firstUser?.userSkills.map((skill) => skill.name.toLowerCase()) ?? []);
    const matchedSkills = targetJob.skills.filter((skill) => userSkills.has(skill.name.toLowerCase()));
    const score = targetJob.skills.length === 0 ? 50 : Math.round((matchedSkills.length / targetJob.skills.length) * 100);

    await prisma.job.update({
      where: { id: jobId },
      data: {
        fitScore: score,
        scoreReason:
          targetJob.skills.length === 0
            ? "No explicit skills were provided, so Clara assigned a neutral initial score."
            : `Matched ${matchedSkills.length} of ${targetJob.skills.length} listed skills.`
      }
    });

    return { jobId, score };
  },
  { connection: redisConnectionOptions }
);
