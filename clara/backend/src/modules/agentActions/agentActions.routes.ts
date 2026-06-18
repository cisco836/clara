import { Router } from "express";
import { prisma } from "../../lib/prisma";

export const agentActionsRouter = Router();

agentActionsRouter.get("/", async (_req, res, next) => {
  try {
    const actions = await prisma.agentAction.findMany({
      include: {
        job: { include: { company: true } },
        application: true
      },
      orderBy: { createdAt: "desc" },
      take: 100
    });

    res.json(actions);
  } catch (error) {
    next(error);
  }
});

agentActionsRouter.post("/:id/approve", async (req, res, next) => {
  try {
    const action = await prisma.agentAction.update({
      where: { id: req.params.id },
      data: {
        status: "APPROVED",
        approvedAt: new Date()
      }
    });

    res.json(action);
  } catch (error) {
    next(error);
  }
});

agentActionsRouter.post("/:id/reject", async (req, res, next) => {
  try {
    const action = await prisma.agentAction.update({
      where: { id: req.params.id },
      data: {
        status: "REJECTED",
        rejectedAt: new Date()
      }
    });

    res.json(action);
  } catch (error) {
    next(error);
  }
});
