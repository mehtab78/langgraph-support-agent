import type { TriageStateType } from "@/agent/state";

export const SCORE_THRESHOLD = 0.7;

export function routeAfterClassify(state: TriageStateType): "retrieve" | "escalate" {
  return state.inScope ? "retrieve" : "escalate";
}

export function confidenceGate(state: TriageStateType): "assign" | "escalate" {
  return state.grounded && state.topScore >= SCORE_THRESHOLD ? "assign" : "escalate";
}
