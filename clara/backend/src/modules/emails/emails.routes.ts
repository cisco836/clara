import { Router } from "express";
import { prisma } from "../../lib/prisma";

export const emailsRouter = Router();

emailsRouter.get("/", async (_req, res, next) => {
  try {
    // TODO: Import Gmail messages after OAuth is implemented.
    const emails = await prisma.email.findMany({
      include: {
        recruiter: true
      },
      orderBy: { receivedAt: "desc" },
      take: 100
    });

    res.json(emails);
  } catch (error) {
    next(error);
  }
});
