export type KbEntry = { id: string; text: string; embedding: number[] };
export type ScoredPassage = { id: string; text: string; score: number };

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

export function searchKnowledgeBase(
  queryEmbedding: number[],
  kb: KbEntry[],
  topK = 3,
): ScoredPassage[] {
  return kb
    .map((e) => ({ id: e.id, text: e.text, score: cosineSimilarity(queryEmbedding, e.embedding) }))
    .sort((x, y) => y.score - x.score)
    .slice(0, topK);
}
