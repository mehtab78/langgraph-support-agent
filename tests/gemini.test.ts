import { describe, it, expect } from "vitest";
import { getChatModel, getEmbeddings } from "@/lib/gemini";

describe("gemini factories", () => {
  it("builds a chat model exposing invoke", () => {
    process.env.GOOGLE_API_KEY ??= "test-key";
    expect(typeof getChatModel().invoke).toBe("function");
  });
  it("builds embeddings exposing embedQuery", () => {
    process.env.GOOGLE_API_KEY ??= "test-key";
    expect(typeof getEmbeddings().embedQuery).toBe("function");
  });
});
