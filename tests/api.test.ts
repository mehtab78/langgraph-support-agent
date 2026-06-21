import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/kb", () => ({ loadKb: () => [{ id: "billing-0", text: "billing", embedding: [1, 0] }] }));
vi.mock("@/lib/gemini", () => ({
  getChatModel: () => { let c = 0; return { withStructuredOutput: () => ({ invoke: async () => (c++ === 0 ? { category: "billing", priority: "high", inScope: true } : { draftReply: "see [billing-0]", grounded: true }) }) }; },
  getEmbeddings: () => ({ embedQuery: async () => [1, 0] }),
}));
vi.mock("@/lib/slack", () => ({ notifySlack: async () => {} }));

import { POST } from "@/app/api/triage/route";

describe("POST /api/triage", () => {
  it("streams step events ending in a final assigned state", async () => {
    const req = new Request("http://localhost/api/triage", {
      method: "POST", body: JSON.stringify({ ticketText: "billing question" }),
    });
    const res = await POST(req);
    const text = await res.text();
    const events = text.trim().split("\n").map((l) => JSON.parse(l));
    const final = events.at(-1)!;
    expect(final.node).toBe("__final__");
    expect(final.state.route).toBe("assigned");
    // accumulated state retains earlier nodes' fields, not just the last delta
    expect(final.state.category).toBe("billing");
    expect(final.state.draftReply).toContain("billing-0");
  });
});
