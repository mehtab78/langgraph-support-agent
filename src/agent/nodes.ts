import { z } from "zod";
import type { TriageStateType } from "@/agent/state";

const ClassifySchema = z.object({
  category: z.enum(["billing", "account", "technical", "feature_request", "other"]),
  priority: z.enum(["low", "normal", "high", "urgent"]),
  inScope: z.boolean(),
});

const DraftSchema = z.object({
  draftReply: z.string(),
  grounded: z.boolean(),
});

type StructModel = { withStructuredOutput: (s: unknown) => { invoke: (input: unknown) => Promise<any> } };

export function makeClassifyNode(model: StructModel) {
  return async (state: TriageStateType) => {
    const res = await model.withStructuredOutput(ClassifySchema).invoke(
      `Classify this customer support ticket. Set inScope=false only if it is spam or unrelated to a software product (billing, account, technical, feature requests are in scope).\n\nTicket: ${state.ticketText}`,
    );
    return { category: res.category, priority: res.priority, inScope: res.inScope };
  };
}

export function makeDraftNode(model: StructModel) {
  return async (state: TriageStateType) => {
    const context = state.passages.map((p) => `[${p.id}] ${p.text}`).join("\n\n");
    const res = await model.withStructuredOutput(DraftSchema).invoke(
      `You are a support agent. Answer the ticket USING ONLY the knowledge-base passages below. ` +
      `Cite passages inline like [billing-2]. If the passages do not contain the answer, set grounded=false and write a brief escalation note instead of inventing.\n\n` +
      `Passages:\n${context}\n\nTicket: ${state.ticketText}`,
    );
    return { draftReply: res.draftReply, grounded: res.grounded };
  };
}
