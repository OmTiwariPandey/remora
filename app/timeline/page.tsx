"use client";
import { useEffect, useState } from "react";
import { listTasks, Task } from "../lib/tasks";

export default function TimelinePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  useEffect(() => {
    const t = listTasks().filter((x) => !!x.completedAt).sort((a, b) => Date.parse(b.completedAt!) - Date.parse(a.completedAt!));
    setTasks(t);
  }, []);
  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Timeline</h1>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {tasks.map((t) => (
          <li key={t.id} style={{ borderBottom: "1px solid #eee", padding: "8px 0" }}>
            <div style={{ fontWeight: 600 }}>{t.title}</div>
            <div style={{ fontSize: 12, color: "#666" }}>{new Date(t.completedAt!).toLocaleString()}</div>
          </li>
        ))}
        {tasks.length === 0 && <li style={{ color: "#666" }}>No completed tasks yet.</li>}
      </ul>
    </main>
  );
}


