import { RecommendedAction } from "../shared/agentTypes";
import { ClaraPolicyDecision, enforceClaraPolicy } from "./clara.policy";

export function superviseRecommendedActions(actions: RecommendedAction[]): ClaraPolicyDecision[] {
  return actions.map((action) => enforceClaraPolicy(action));
}
