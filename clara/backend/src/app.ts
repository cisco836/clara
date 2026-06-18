import cors from "cors";
import express from "express";
import { agentActionsRouter } from "./modules/agentActions/agentActions.routes";
import { applicationsRouter } from "./modules/applications/applications.routes";
import { emailsRouter } from "./modules/emails/emails.routes";
import { jobsRouter } from "./modules/jobs/jobs.routes";
import { notificationsRouter } from "./modules/notifications/notifications.routes";
import { usersRouter } from "./modules/users/users.routes";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "clara-backend" });
  });

  app.use("/api/users", usersRouter);
  app.use("/api/emails", emailsRouter);
  app.use("/api/jobs", jobsRouter);
  app.use("/api/applications", applicationsRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/agent-actions", agentActionsRouter);

  return app;
}
