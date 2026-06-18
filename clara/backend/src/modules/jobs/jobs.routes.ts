import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { getJobScoreQueue } from "../../queues";

export const jobsRouter = Router();

const manualJobSchema = z.object({
  title: z.string().min(1),
  companyName: z.string().min(1).optional(),
  url: z.string().url().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  skills: z.array(z.string().min(1)).default([])
});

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
        description: input.description,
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
      await getJobScoreQueue().add("score-job", { jobId: job.id });
    } catch (queueError) {
      console.warn("Job was created, but Clara could not enqueue scoring.", queueError);
    }

    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
});
