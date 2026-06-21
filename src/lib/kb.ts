import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { KbEntry } from "@/lib/retrieval";

export function loadKb(): KbEntry[] {
  return JSON.parse(readFileSync(join(process.cwd(), "data/kb-embeddings.json"), "utf8"));
}
