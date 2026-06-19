import {
  ApprovalStatus,
  RecommendedAction,
  RiskLevel,
  recommendedActionSchema
} from "../shared/agentTypes";

const externalHighRiskActions = new Set(["send_email", "apply_to_job", "message_recruiter"]);

export type ClaraPolicyDecision = RecommendedAction & {
  riskLevel: RiskLevel;
  requiresApproval: boolean;
  approvalStatus: ApprovalStatus;
};

export function enforceClaraPolicy(action: RecommendedAction): ClaraPolicyDecision {
  const parsed = recommendedActionSchema.parse(action);
  let riskLevel: RiskLevel = parsed.riskLevel;
  let requiresApproval = parsed.requiresApproval;

  if (externalHighRiskActions.has(parsed.type)) {
    riskLevel = "high";
    requiresApproval = true;
  }

  if (parsed.type === "create_application") {
    riskLevel = "medium";
    requiresApproval = true;
  }

  if (parsed.type === "notify_user") {
    riskLevel = "low";
    requiresApproval = false;
  }

  if (parsed.type === "update_application_status") {
    const status = String(parsed.payload.status ?? "").toLowerCase();
    if (["offer", "accepted", "withdrawn"].includes(status)) {
      riskLevel = "medium";
      requiresApproval = true;
    } else {
      riskLevel = "low";
      requiresApproval = false;
    }
  }

  return {
    ...parsed,
    riskLevel,
    requiresApproval,
    approvalStatus: requiresApproval ? "pending" : "not_required"
  };
}

export function assertExternalActionCanExecute(action: ClaraPolicyDecision) {
  if (externalHighRiskActions.has(action.type) && action.approvalStatus !== "not_required") {
    throw new Error("External action cannot execute without explicit user approval.");
  }
}
