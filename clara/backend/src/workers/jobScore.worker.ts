import { Worker } from "bullmq";
import { redisConnectionOptions } from "../lib/redis";
import { analyzeJob } from "../modules/jobs/jobs.analysisService";

export const jobScoreWorker = new Worker(
  "job-score",
  async (job) => {
    const jobId = job.data.jobId as string | undefined;

    if (!jobId) {
      return { skipped: true, reason: "Missing jobId" };
    }

    const analyzedJob = await analyzeJob(jobId);

    return {
      jobId,
      score: analyzedJob.fitScore,
      mode: analyzedJob.aiPayload && typeof analyzedJob.aiPayload === "object" && "mode" in analyzedJob.aiPayload ? analyzedJob.aiPayload.mode : "unknown"
    };
  },
  { connection: redisConnectionOptions }
);
