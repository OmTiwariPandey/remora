"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { generateOneSentence } from "./lib/slm_client";

export default function HomePage() {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [cites, setCites] = useState<Array<{ id: number; text: string }>>([]);
  const params = useSearchParams();

  async function ask() {
    if (!q.trim()) return;
    setLoading(true);
    setAnswer("");
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q }),
      });
      const data = await res.json();
      const citations: Array<{ id: number; text: string }> = data.citations ?? [];
      setCites(citations);
      const ctx = citations.map((c) => c.text).join("\n\n");
      // Stream one-sentence answer via SLM; fallback happens inside
      let final = "";
      try {
        for await (const chunk of generateOneSentence(q, ctx)) {
          setAnswer(chunk);
          final = chunk;
        }
      } catch {
        setAnswer(data.answer ?? "");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const qp = params.get("q");
    if (qp && qp !== q) {
      setQ(qp);
      // auto ask
      (async () => { await ask(); })();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  return (
    <main>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Ask about the story</h1>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask any detail (e.g., When was she born?)"
          style={{ flex: 1, padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
        />
        <button onClick={ask} disabled={loading} style={{ padding: "10px 14px" }}>
          {loading ? "Thinking…" : "Ask"}
        </button>
      </div>
      {answer && (
        <div style={{ marginTop: 16, padding: 12, background: "#fafafa", borderRadius: 8 }}>
          <div style={{ fontSize: 14, whiteSpace: "pre-wrap" }}>{answer}</div>
        </div>
      )}
      {cites.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Citations</div>
          <ol style={{ paddingLeft: 18, fontSize: 13, color: "#333" }}>
            {cites.map((c) => (
              <li key={c.id} style={{ marginBottom: 6 }}>
                <span style={{ whiteSpace: "pre-wrap" }}>{c.text}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      <p style={{ marginTop: 16, fontSize: 12, color: "#555" }}>
        Tip: Paste the life story under "Ingest Story" first.
      </p>
    </main>
  );
}


