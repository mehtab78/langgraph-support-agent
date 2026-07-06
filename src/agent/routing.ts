import type { QuireStateType } from "@/agent/state";

// Calibrated against gemini-embedding-001 on the sample tickets: genuine grounded
// answers score 0.676–0.729; a not-in-KB query scored 0.571 (and grounded=false).
// 0.65 sits in the gap. The `grounded` flag is the primary guard; this is the secondary.
export const SCORE_THRESHOLD = 0.65;

export function routeAfterClassify(state: QuireStateType): "retrieve" | "escalate" {
  return state.inScope ? "retrieve" : "escalate";
}

export function confidenceGate(state: QuireStateType): "assign" | "escalate" {
  return state.grounded && state.topScore >= SCORE_THRESHOLD ? "assign" : "escalate";
}
