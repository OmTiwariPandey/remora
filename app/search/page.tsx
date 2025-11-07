"use client";
import { useEffect, useMemo, useState } from "react";
import { listTasks } from "../lib/tasks";
import { listPeople } from "../lib/people";
import { buildIndex, topK } from "../lib/retrieval_items";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const tasks = listTasks();
  const people = listPeople();
  const index = useMemo(() => buildIndex([
    ...tasks.map((t) => ({ id: `task:${t.id}`, text: t.title + (t.notes ? "\n" + t.notes : ""), tags: t.completedAt ? ["completed"] : ["open"], type: "task" })),
    ...people.map((p) => ({ id: `person:${p.id}`, text: [p.name, ...p.aliases].join(" "), tags: p.optedOut ? ["optedOut"] : ["enrolled"], type: "person" })),
  ]), [tasks.length, people.length]);
  const [results, setResults] = useState<any[]>([]);

  function run() {
    if (!q.trim()) { setResults([]); return; }
    const r = topK(q, index, 10, undefined);
    setResults(r);
  }

  useEffect(() => { /* optional: live */ }, []);

  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Search</h1>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tasks…" style={{ flex: 1, padding: 10, border: "1px solid #ccc", borderRadius: 8 }} />
        <button onClick={run} style={{ padding: "10px 14px" }}>Search</button>
      </div>
      <ul style={{ marginTop: 12, listStyle: "none", padding: 0 }}>
        {results.map((r) => (
          <li key={r.id} style={{ borderBottom: "1px solid #eee", padding: "8px 0" }}>
            <div style={{ fontWeight: 600 }}>{r.text}</div>
            <div style={{ fontSize: 12, color: "#666" }}>{r.type} {r.tags?.join(", ")}</div>
          </li>
        ))}
        {results.length === 0 && <li style={{ color: "#666", paddingTop: 10 }}>No results.</li>}
      </ul>
    </main>
  );
}


