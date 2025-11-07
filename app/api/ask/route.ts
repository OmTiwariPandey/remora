import { NextResponse } from "next/server";
import { loadIndex } from "@/lib/store";
import { topK, Index } from "@/lib/retrieval";
import { answerFromContext } from "@/lib/slm";

export async function POST(req: Request) {
  const { q } = await req.json();
  if (!q || typeof q !== "string") return NextResponse.json({ error: "q required" }, { status: 400 });
  const index = await loadIndex<Index>();
  if (!index) return NextResponse.json({ answer: "No story ingested yet." });
  const ctx = topK(q, index, 5);
  const answer = answerFromContext(q, ctx);
  return NextResponse.json({ answer, citations: ctx.map((c) => ({ id: c.id, text: c.text })) });
}


