import { describe, it, expect } from "vitest";
import { routeAfterClassify, confidenceGate, SCORE_THRESHOLD } from "@/agent/routing";

const base = {
  ticketText: "", category: "other", priority: "normal",
  inScope: true, passages: [], topScore: 0, draftReply: "", grounded: false, route: "",
};

describe("routeAfterClassify", () => {
  it("routes in-scope tickets to retrieve", () => {
    expect(routeAfterClassify({ ...base, inScope: true })).toBe("retrieve");
  });
  it("routes out-of-scope tickets to escalate", () => {
    expect(routeAfterClassify({ ...base, inScope: false })).toBe("escalate");
  });
});

describe("confidenceGate", () => {
  it("assigns when grounded and score >= threshold", () => {
    expect(confidenceGate({ ...base, grounded: true, topScore: SCORE_THRESHOLD })).toBe("assign");
  });
  it("escalates when score below threshold", () => {
    expect(confidenceGate({ ...base, grounded: true, topScore: SCORE_THRESHOLD - 0.01 })).toBe("escalate");
  });
  it("escalates when not grounded", () => {
    expect(confidenceGate({ ...base, grounded: false, topScore: 1 })).toBe("escalate");
  });
});
