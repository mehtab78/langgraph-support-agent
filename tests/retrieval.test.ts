import { describe, it, expect } from "vitest";
import { cosineSimilarity, searchKnowledgeBase } from "@/lib/retrieval";

describe("cosineSimilarity", () => {
  it("is 1 for identical vectors", () => {
    expect(cosineSimilarity([1, 0], [1, 0])).toBeCloseTo(1);
  });
  it("is 0 for orthogonal vectors", () => {
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0);
  });
});

describe("searchKnowledgeBase", () => {
  const kb = [
    { id: "a", text: "billing and invoices", embedding: [1, 0] },
    { id: "b", text: "password reset", embedding: [0, 1] },
  ];
  it("ranks the closest entry first with its score", () => {
    const res = searchKnowledgeBase([1, 0], kb, 2);
    expect(res[0].id).toBe("a");
    expect(res[0].score).toBeCloseTo(1);
    expect(res).toHaveLength(2);
  });
  it("respects topK", () => {
    expect(searchKnowledgeBase([1, 0], kb, 1)).toHaveLength(1);
  });
});
