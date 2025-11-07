"use client";
import { useState } from "react";
import { parseIntent } from "../lib/intent";
import { routeIntent } from "../lib/router";

export default function DebugPage() {
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<any>(null);
  async function run() {
    const intent = parseIntent(text);
    setParsed(intent);
    await routeIntent(intent, { speak: () => {}, banner: () => {} });
  }
  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Debug / Commands</h1>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a command (e.g., add task buy milk)" style={{ flex: 1, padding: 10, border: "1px solid #ccc", borderRadius: 8 }} />
        <button onClick={run} style={{ padding: "10px 14px" }}>Run</button>
      </div>
      {parsed && (
        <pre style={{ background: "#fafafa", padding: 10, borderRadius: 8, marginTop: 12 }}>{JSON.stringify(parsed, null, 2)}</pre>
      )}
    </main>
  );
}


