import { z } from "zod";

export const riskLevelSchema = z.enum(["low", "medium", "high"]);
export type RiskLevel = z.infer<typeof riskLevelSchema>;

export const approvalStatusSchema = z.enum(["not_required", "pending"]);
export type ApprovalStatus = z.infer<typeof approvalStatusSchema>;

export const recommendedActionTypeSchema = z.enum([
  "create_application",
  "generate_resume",
  "notify_user",
  "send_email",
  "apply_to_job",
  "message_recruiter",
  "update_application_status"
]);

export const recommendedActionSchema = z.object({
  type: recommendedActionTypeSchema,
  title: z.string(),
  summary: z.string(),
  riskLevel: riskLevelSchema,
  requiresApproval: z.boolean(),
  payload: z.record(z.unknown()).default({})
});

export type RecommendedAction = z.infer<typeof recommendedActionSchema>;

export const agentDecisionSchema = z.enum(["ignore", "consider", "shortlist", "apply"]);
export type AgentDecision = z.infer<typeof agentDecisionSchema>;

export const jobAnalysisResultSchema = z.object({
  fitScore: z.number().int().min(0).max(100),
  decision: agentDecisionSchema,
  summary: z.string(),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  concerns: z.array(z.string()),
  suggestedResumeAngle: z.string(),
  recommendedActions: z.array(recommendedActionSchema)
});

export type JobAnalysisResult = z.infer<typeof jobAnalysisResultSchema>;

export const mailAnalysisResultSchema = z.object({
  classification: z.string(),
  summary: z.string(),
  recommendedActions: z.array(recommendedActionSchema)
});

export type MailAnalysisResult = z.infer<typeof mailAnalysisResultSchema>;
