import { buildTriageGraph } from "@/agent/graph";
import { getChatModel, getEmbeddings } from "@/lib/gemini";
import { notifySlack } from "@/lib/slack";
import { loadKb } from "@/lib/kb";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { ticketText } = await req.json();
  const graph = buildTriageGraph({
    model: getChatModel(),
    embeddings: getEmbeddings(),
    kb: loadKb(),
    notify: (p) => notifySlack(process.env.SLACK_WEBHOOK_URL ?? "", p),
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // Each "updates" chunk is one node's delta; accumulate so __final__ holds full state.
      let acc: Record<string, unknown> = { ticketText };
      for await (const chunk of await graph.stream({ ticketText }, { streamMode: "updates" })) {
        for (const [node, update] of Object.entries(chunk)) {
          acc = { ...acc, ...(update as object) };
          controller.enqueue(encoder.encode(JSON.stringify({ node, state: update }) + "\n"));
        }
      }
      controller.enqueue(encoder.encode(JSON.stringify({ node: "__final__", state: acc }) + "\n"));
      controller.close();
    },
  });

  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson" } });
}
