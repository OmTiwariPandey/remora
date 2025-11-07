import { NextResponse } from "next/server";
import { saveStory, saveIndex, saveMetadata } from "@/lib/store";
import { buildIndex, chunkStory } from "@/lib/retrieval";
import { extractMetadata } from "@/lib/extract";

export async function POST(req: Request) {
  const { text } = await req.json();
  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "text required" }, { status: 400 });
  }
  await saveStory(text);
  const chunks = chunkStory(text);
  const index = buildIndex(chunks);
  await saveIndex(index);
  const meta = extractMetadata(text);
  await saveMetadata(meta);
  return NextResponse.json({ ok: true, chunks: chunks.length });
}


