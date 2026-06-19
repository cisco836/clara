import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { closeJobScoreQueue, getJobScoreQueue } from "../../queues";
import { analyzeJob } from "./jobs.analysisService";

export const jobsRouter = Router();

const manualJobSchema = z.object({
  title: z.string().min(1),
  companyName: z.string().min(1).optional(),
  url: z.string().url().optional(),
  location: z.string().optional(),
  workplaceType: z.string().optional(),
  employmentType: z.string().optional(),
  description: z.string().optional(),
  requirements: z.string().optional(),
  responsibilities: z.string().optional(),
  skills: z.array(z.string().min(1)).default([])
});

async function enqueueJobScoring(jobId: string) {
  await Promise.race([
    getJobScoreQueue().add("score-job", { jobId }),
    new Promise((_resolve, reject) => {
      setTimeout(() => reject(new Error("Timed out connecting to Redis job-score queue.")), 1500);
    })
  ]);
}

jobsRouter.get("/", async (_req, res, next) => {
  try {
    const jobs = await prisma.job.findMany({
      include: {
        company: true,
        skills: true
      },
      orderBy: { createdAt: "desc" },
      take: 100
    });

    res.json(jobs);
  } catch (error) {
    next(error);
  }
});

jobsRouter.post("/:id/analyze", async (req, res, next) => {
  try {
    const job = await analyzeJob(req.params.id);
    res.json(job);
  } catch (error) {
    next(error);
  }
});

jobsRouter.post("/manual", async (req, res, next) => {
  try {
    const input = manualJobSchema.parse(req.body);
    const company = input.companyName
      ? await prisma.company.upsert({
          where: { name: input.companyName },
          update: {},
          create: { name: input.companyName }
        })
      : null;

    const job = await prisma.job.create({
      data: {
        title: input.title,
        companyId: company?.id,
        url: input.url,
        location: input.location,
        workplaceType: input.workplaceType,
        employmentType: input.employmentType,
        description: input.description,
        requirements: input.requirements,
        responsibilities: input.responsibilities,
        source: "MANUAL_URL",
        skills: {
          create: input.skills.map((name) => ({ name }))
        }
      },
      include: {
        company: true,
        skills: true
      }
    });

    try {
      await enqueueJobScoring(job.id);
    } catch (queueError) {
      console.warn("Job was created, but Clara could not enqueue scoring.", queueError);
      void closeJobScoreQueue().catch((closeError) => {
        console.warn("Could not close unavailable job-score queue.", closeError);
      });
    }

    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
});
