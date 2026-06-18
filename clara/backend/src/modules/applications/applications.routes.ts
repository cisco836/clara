import { Router } from "express";
import { prisma } from "../../lib/prisma";

export const applicationsRouter = Router();

applicationsRouter.get("/", async (_req, res, next) => {
  try {
    const applications = await prisma.application.findMany({
      include: {
        job: { include: { company: true } },
        company: true,
        recruiter: true,
        events: { orderBy: { occurredAt: "desc" } }
      },
      orderBy: { updatedAt: "desc" },
      take: 100
    });

    res.json(applications);
  } catch (error) {
    next(error);
  }
});
