export type Item = { id: string; text: string; tags?: string[]; type?: string };
export type Chunk = { id: string; tokens: string[]; tags: string[]; type?: string; text: string };
export type Index = { chunks: Chunk[]; df: Record<string, number>; N: number };

function tokenize(s: string): string[] {
  return (s || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function buildIndex(items: Item[]): Index {
  const chunks: Chunk[] = items.map((it) => ({ id: it.id, text: it.text, tokens: tokenize(it.text), tags: (it.tags || []).map((t) => t.toLowerCase()), type: it.type }));
  const df: Record<string, number> = {};
  for (const c of chunks) {
    const uniq = new Set(c.tokens);
    for (const t of uniq) df[t] = (df[t] ?? 0) + 1;
  }
  return { chunks, df, N: chunks.length };
}

export type SearchFilter = { type?: string; tagsAny?: string[] };

export function topK(q: string, index: Index, k = 10, filter?: SearchFilter): Chunk[] {
  const qTokens = tokenize(q);
  const idf = (t: string) => Math.log((index.N + 1) / ((index.df[t] ?? 0) + 1));
  const scores: Array<{ id: string; score: number }> = [];
  for (const c of index.chunks) {
    if (filter?.type && c.type !== filter.type) continue;
    if (filter?.tagsAny && filter.tagsAny.length > 0) {
      const qtags = new Set(filter.tagsAny.map((t) => t.toLowerCase()));
      const has = c.tags.some((t) => qtags.has(t));
      if (!has) continue;
    }
    let s = 0;
    for (const t of qTokens) {
      const tf = c.tokens.filter((x) => x === t).length;
      if (tf > 0) s += tf * idf(t);
    }
    if (s > 0) scores.push({ id: c.id, score: s });
  }
  scores.sort((a, b) => b.score - a.score);
  const byId = new Map(index.chunks.map((c) => [c.id, c] as const));
  return scores.slice(0, k).map((r) => byId.get(r.id)!).filter(Boolean);
}


