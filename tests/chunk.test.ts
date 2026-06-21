import { describe, it, expect } from "vitest";
import { chunkMarkdown } from "@/lib/chunk";

describe("chunkMarkdown", () => {
  it("splits on blank lines and ids each chunk by source+index", () => {
    const out = chunkMarkdown("Para one.\n\nPara two.", "billing");
    expect(out).toEqual([
      { id: "billing-0", text: "Para one." },
      { id: "billing-1", text: "Para two." },
    ]);
  });
  it("drops empty chunks", () => {
    expect(chunkMarkdown("only.\n\n\n\n", "x")).toHaveLength(1);
  });
});
