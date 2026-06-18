import { Queue } from "bullmq";
import { redisConnectionOptions } from "../lib/redis";

let emailProcessQueue: Queue | undefined;
let jobScoreQueue: Queue | undefined;
let claraSupervisorQueue: Queue | undefined;

export function getEmailProcessQueue() {
  emailProcessQueue ??= new Queue("email-process", {
    connection: redisConnectionOptions
  });

  return emailProcessQueue;
}

export function getJobScoreQueue() {
  jobScoreQueue ??= new Queue("job-score", {
    connection: redisConnectionOptions
  });

  return jobScoreQueue;
}

export function getClaraSupervisorQueue() {
  claraSupervisorQueue ??= new Queue("clara-supervisor", {
    connection: redisConnectionOptions
  });

  return claraSupervisorQueue;
}
