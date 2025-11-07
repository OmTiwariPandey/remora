export type Chunk = { id: number; text: string; tokens: string[] };
export type Index = { chunks: Chunk[]; df: Record<string, number>; N: number };

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function chunkStory(raw: string, maxChars = 600): Chunk[] {
  const paras = raw.split(/\n\s*\n/);
  const chunks: Chunk[] = [];
  let id = 0;
  for (const p of paras) {
    if (!p.trim()) continue;
    // further split long paragraphs
    for (let i = 0; i < p.length; i += maxChars) {
      const sub = p.slice(i, i + maxChars).trim();
      if (!sub) continue;
      chunks.push({ id: id++, text: sub, tokens: tokenize(sub) });
    }
  }
  return chunks;
}

export function buildIndex(chunks: Chunk[]): Index {
  const df: Record<string, number> = {};
  for (const c of chunks) {
    const uniq = new Set(c.tokens);
    for (const t of uniq) df[t] = (df[t] ?? 0) + 1;
  }
  return { chunks, df, N: chunks.length };
}

function score(query: string, index: Index): Array<{ id: number; score: number }> {
  const qTokens = tokenize(query);
  const scores: Array<{ id: number; score: number }> = [];
  const idf = (t: string) => Math.log((index.N + 1) / ((index.df[t] ?? 0) + 1));
  for (const c of index.chunks) {
    let s = 0;
    for (const t of qTokens) {
      const tf = c.tokens.filter((x) => x === t).length;
      if (tf > 0) s += tf * idf(t);
    }
    if (s > 0) scores.push({ id: c.id, score: s });
  }
  scores.sort((a, b) => b.score - a.score);
  return scores;
}

export function topK(query: string, index: Index, k = 5): Chunk[] {
  const s = score(query, index).slice(0, k);
  const byId = new Map(index.chunks.map((c) => [c.id, c] as const));
  return s.map((r) => byId.get(r.id)!).filter(Boolean);
}


