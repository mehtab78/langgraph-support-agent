import { StateGraph, START, END } from "@langchain/langgraph";
import { TriageState } from "@/agent/state";
import { routeAfterClassify, confidenceGate } from "@/agent/routing";
import {
  makeClassifyNode, makeRetrieveNode, makeDraftNode, makeAssignNode, makeEscalateNode,
} from "@/agent/nodes";
import type { KbEntry } from "@/lib/retrieval";

type Deps = {
  model: any;
  embeddings: { embedQuery: (t: string) => Promise<number[]> };
  kb: KbEntry[];
  notify: (p: { text: string }) => Promise<void>;
};

export function buildTriageGraph(deps: Deps) {
  return new StateGraph(TriageState)
    .addNode("classify", makeClassifyNode(deps.model))
    .addNode("retrieve", makeRetrieveNode(deps.embeddings, deps.kb))
    .addNode("draft", makeDraftNode(deps.model))
    .addNode("assign", makeAssignNode(deps.notify))
    .addNode("escalate", makeEscalateNode(deps.notify))
    .addEdge(START, "classify")
    .addConditionalEdges("classify", routeAfterClassify, { retrieve: "retrieve", escalate: "escalate" })
    .addEdge("retrieve", "draft")
    .addConditionalEdges("draft", confidenceGate, { assign: "assign", escalate: "escalate" })
    .addEdge("assign", END)
    .addEdge("escalate", END)
    .compile();
}
