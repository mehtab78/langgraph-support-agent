import { describe, it, expect, vi } from "vitest";
import { buildTriageGraph } from "@/agent/graph";

const kb = [{ id: "billing-0", text: "billing", embedding: [1, 0] }];
const embeddings = { embedQuery: async () => [1, 0] };
function model(classOut: any, draftOut: any) {
  let call = 0;
  return { withStructuredOutput: () => ({ invoke: async () => (call++ === 0 ? classOut : draftOut) }) };
}

describe("triage graph", () => {
  it("assigns an in-scope, grounded, high-score ticket", async () => {
    const notify = vi.fn().mockResolvedValue(undefined);
    const g = buildTriageGraph({
      model: model({ category: "billing", priority: "high", inScope: true }, { draftReply: "see [billing-0]", grounded: true }) as any,
      embeddings: embeddings as any, kb, notify,
    });
    const out = await g.invoke({ ticketText: "billing question" });
    expect(out.route).toBe("assigned");
    expect(out.draftReply).toContain("billing-0");
  });

  it("escalates an out-of-scope ticket without drafting", async () => {
    const notify = vi.fn().mockResolvedValue(undefined);
    const g = buildTriageGraph({
      model: model({ category: "other", priority: "low", inScope: false }, { draftReply: "x", grounded: true }) as any,
      embeddings: embeddings as any, kb, notify,
    });
    const out = await g.invoke({ ticketText: "buy followers?" });
    expect(out.route).toBe("escalated");
  });

  it("escalates when the draft is not grounded", async () => {
    const notify = vi.fn().mockResolvedValue(undefined);
    const g = buildTriageGraph({
      model: model({ category: "technical", priority: "normal", inScope: true }, { draftReply: "not covered", grounded: false }) as any,
      embeddings: embeddings as any, kb, notify,
    });
    const out = await g.invoke({ ticketText: "obscure question" });
    expect(out.route).toBe("escalated");
  });
});
