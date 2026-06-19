import { Queue } from "bullmq";
import { redisConnectionOptions } from "../lib/redis";

let emailProcessQueue: Queue | undefined;
let jobScoreQueue: Queue | undefined;
let claraSupervisorQueue: Queue | undefined;

function createQueue(name: string) {
  const queue = new Queue(name, {
    connection: redisConnectionOptions
  });

  queue.on("error", (error) => {
    console.warn(`Redis queue "${name}" is unavailable.`, error.message);
  });

  return queue;
}

export function getEmailProcessQueue() {
  emailProcessQueue ??= createQueue("email-process");

  return emailProcessQueue;
}

export function getJobScoreQueue() {
  jobScoreQueue ??= createQueue("job-score");

  return jobScoreQueue;
}

export async function closeJobScoreQueue() {
  if (!jobScoreQueue) {
    return;
  }

  const queue = jobScoreQueue;
  jobScoreQueue = undefined;
  await queue.close();
}

export function getClaraSupervisorQueue() {
  claraSupervisorQueue ??= createQueue("clara-supervisor");

  return claraSupervisorQueue;
}
