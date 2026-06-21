import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "dotenv";
config({ path: ".env.local" });

import { getEmbeddings } from "../src/lib/gemini";
import { chunkMarkdown } from "../src/lib/chunk";
import type { KbEntry } from "../src/lib/retrieval";

async function main() {
  const dir = join(process.cwd(), "data/kb");
  const chunks = readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .flatMap((f) => chunkMarkdown(readFileSync(join(dir, f), "utf8"), f.replace(/\.md$/, "")));

  const embeddings = getEmbeddings();
  const vectors = await embeddings.embedDocuments(chunks.map((c) => c.text));
  const kb: KbEntry[] = chunks.map((c, i) => ({ id: c.id, text: c.text, embedding: vectors[i] }));

  writeFileSync(join(process.cwd(), "data/kb-embeddings.json"), JSON.stringify(kb, null, 2));
  console.log(`Embedded ${kb.length} chunks → data/kb-embeddings.json`);
}

main();
