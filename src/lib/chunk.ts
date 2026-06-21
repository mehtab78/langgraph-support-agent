export function chunkMarkdown(text: string, source: string): { id: string; text: string }[] {
  return text
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
    .map((t, i) => ({ id: `${source}-${i}`, text: t }));
}
