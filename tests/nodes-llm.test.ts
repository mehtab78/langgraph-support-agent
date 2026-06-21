import { describe, it, expect } from "vitest";
import { makeClassifyNode, makeDraftNode } from "@/agent/nodes";

// Fake model: withStructuredOutput returns an object whose invoke yields canned JSON.
function fakeModel(canned: unknown) {
  return { withStructuredOutput: () => ({ invoke: async () => canned }) };
}

describe("classify node", () => {
  it("maps structured output into state fields", async () => {
    const node = makeClassifyNode(fakeModel({ category: "billing", priority: "high", inScope: true }) as any);
    const out = await node({ ticketText: "I was double charged" } as any);
    expect(out).toEqual({ category: "billing", priority: "high", inScope: true });
  });
});

describe("draft node", () => {
  it("maps draft + grounded into state fields", async () => {
    const node = makeDraftNode(fakeModel({ draftReply: "Here is how to get a refund...", grounded: true }) as any);
    const out = await node({ ticketText: "refund?", passages: [{ id: "billing-2", text: "Refunds...", score: 0.9 }] } as any);
    expect(out.grounded).toBe(true);
    expect(out.draftReply).toContain("refund");
  });
});
