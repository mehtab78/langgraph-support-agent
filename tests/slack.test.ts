import { describe, it, expect, vi } from "vitest";
import { notifySlack } from "@/lib/slack";

describe("notifySlack", () => {
  it("POSTs the payload to the webhook", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    await notifySlack("https://hook", { text: "hi" });
    expect(fetchMock).toHaveBeenCalledWith("https://hook", expect.objectContaining({ method: "POST" }));
  });
});
