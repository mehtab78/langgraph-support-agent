import { describe, it, expect, vi } from "vitest";
import { makeRetrieveNode, makeAssignNode, makeEscalateNode } from "@/agent/nodes";

const kb = [
  { id: "billing-0", text: "billing info", embedding: [1, 0] },
  { id: "account-0", text: "password reset", embedding: [0, 1] },
];
const fakeEmbeddings = { embedQuery: async () => [1, 0] };

describe("retrieve node", () => {
  it("returns ranked passages and the top score", async () => {
    const node = makeRetrieveNode(fakeEmbeddings as any, kb);
    const out = await node({ ticketText: "billing question" } as any);
    expect(out.passages[0].id).toBe("billing-0");
    expect(out.topScore).toBeCloseTo(1);
  });
});

describe("terminal nodes notify + set route", () => {
  it("assign notifies and sets route=assigned", async () => {
    const notify = vi.fn().mockResolvedValue(undefined);
    const out = await makeAssignNode(notify)({ category: "billing", priority: "high", draftReply: "x" } as any);
    expect(notify).toHaveBeenCalledOnce();
    expect(out.route).toBe("assigned");
  });
  it("escalate notifies and sets route=escalated", async () => {
    const notify = vi.fn().mockResolvedValue(undefined);
    const out = await makeEscalateNode(notify)({ category: "other", priority: "urgent" } as any);
    expect(notify).toHaveBeenCalledOnce();
    expect(out.route).toBe("escalated");
  });
});
