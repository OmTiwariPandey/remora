import { Chunk } from "@/lib/retrieval";

// SLM stub: compose an answer from top chunks
export function answerFromContext(question: string, top: Chunk[]): string {
  if (top.length === 0) return "I couldn't find that in the story.";
  const context = top.map((c) => c.text).join("\n\n");
  // Very simple heuristic: echo the most relevant bits
  return `Q: ${question}\n\nBased on the story:\n\n${context}`;
}


