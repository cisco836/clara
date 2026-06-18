import { Router } from "express";
import { prisma } from "../../lib/prisma";

export const usersRouter = Router();

usersRouter.get("/", async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        userSkills: true,
        claraMemories: true,
        connectedAccounts: true
      },
      orderBy: { createdAt: "asc" }
    });

    res.json(users);
  } catch (error) {
    next(error);
  }
});
