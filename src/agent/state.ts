import { Annotation } from "@langchain/langgraph";
import type { ScoredPassage } from "@/lib/retrieval";

export const QuireState = Annotation.Root({
  ticketText: Annotation<string>,
  category: Annotation<string>,
  priority: Annotation<string>,
  inScope: Annotation<boolean>,
  passages: Annotation<ScoredPassage[]>,
  topScore: Annotation<number>,
  draftReply: Annotation<string>,
  grounded: Annotation<boolean>,
  route: Annotation<string>,
});

export type QuireStateType = typeof QuireState.State;
