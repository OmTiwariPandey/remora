export type Person = { name: string };
export type Event = { when?: string; where?: string; who?: string[]; text: string };
export type Metadata = { people: Person[]; events: Event[] };

const dateLike = /(\b\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|\b\d{4}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b)/i;
const placeHints = /(mumbai|uae|dubai|sharjah|goa|oman|kolkata|bishnupur|georgia|kerala|tamil(nadu)?|al warqa|powai)/i;

export function extractMetadata(raw: string): Metadata {
  const paras = raw.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const peopleSet = new Set<string>();
  const events: Event[] = [];

  // naive name capture from "My name is ..." and proper-case sequences
  const nameMatch = raw.match(/my name is\s+([A-Z][^\n,]+)/i);
  if (nameMatch) {
    const name = nameMatch[1].trim();
    peopleSet.add(name);
  }

  for (const p of paras) {
    const when = (p.match(dateLike)?.[0] ?? undefined);
    const where = (p.match(placeHints)?.[0] ?? undefined);
    const who: string[] = [];
    // crude heuristic: collect capitalized tokens sequences
    const caps = p.match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})\b/g) || [];
    for (const c of caps) {
      if (c.length < 3) continue;
      if (/^(My|I|In|When|After|Before|Since|We|He|She|It|The|A|An|On|At|Of|And)$/i.test(c)) continue;
      who.push(c);
      peopleSet.add(c);
    }
    if (when || where) {
      events.push({ when, where, who: who.slice(0, 4), text: p.slice(0, 300) });
    }
  }

  const people = Array.from(peopleSet).map((name) => ({ name }));
  return { people, events };
}


