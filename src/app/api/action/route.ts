import { notifySlack } from "@/lib/slack";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { action, category, priority, draftReply } = await req.json();
  const text =
    action === "approve"
      ? `✅ APPROVED & SENT · ${category}/${priority}\n${draftReply}`
      : `🚩 ESCALATED by human · ${category}/${priority}\n${draftReply ?? ""}`;

  await notifySlack(process.env.SLACK_WEBHOOK_URL ?? "", { text });
  return Response.json({ ok: true });
}
