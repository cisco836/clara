import { Router } from "express";
import { prisma } from "../../lib/prisma";

export const notificationsRouter = Router();

notificationsRouter.get("/", async (_req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      take: 100
    });

    res.json(notifications);
  } catch (error) {
    next(error);
  }
});
