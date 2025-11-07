"use client";
import { useEffect, useState } from "react";
import { clearEvents, listEvents } from "../lib/audit";

export default function LogsPage() {
  const [events, setEvents] = useState<Array<{ time: number; type: string; payload: any }>>([]);
  async function refresh() { setEvents(await listEvents()); }
  useEffect(() => { refresh(); }, []);
  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Audit Logs</h1>
      <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
        <button onClick={refresh} style={{ padding: "8px 12px" }}>Refresh</button>
        <button onClick={() => { clearEvents(); refresh(); }} style={{ padding: "8px 12px" }}>Clear</button>
      </div>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {events.map((e, i) => (
          <li key={i} style={{ borderBottom: "1px solid #eee", padding: "8px 0" }}>
            <div style={{ fontSize: 12, color: "#666" }}>{new Date(e.time).toLocaleString()} • {e.type}</div>
            <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>{JSON.stringify(e.payload, null, 2)}</pre>
          </li>
        ))}
        {events.length === 0 && <li style={{ color: "#666" }}>No logs.</li>}
      </ul>
    </main>
  );
}


