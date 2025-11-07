"use client";
import { useEffect, useState } from "react";
import { Task, listTasks, addTask, completeTask, removeTask } from "../lib/tasks";
import { useSettings } from "../state/SettingsContext";
import { vibrate } from "../lib/haptics";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const { caregiver } = useSettings();

  function refresh() {
    setTasks(listTasks());
  }

  useEffect(() => { refresh(); }, []);

  function add() {
    if (!title.trim()) return;
    addTask(title.trim());
    setTitle("");
    refresh();
    vibrate(10);
  }

  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Tasks</h1>
      <div style={{ display: "flex", gap: 8 }}>
        <input disabled={caregiver} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task" style={{ flex: 1, padding: 10, border: "1px solid #ccc", borderRadius: 8 }} />
        <button disabled={caregiver} onClick={add} style={{ padding: "10px 14px" }}>Add</button>
      </div>
      <ul style={{ marginTop: 14, padding: 0, listStyle: "none" }}>
        {tasks.map((t) => (
          <li key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 0", borderBottom: "1px solid #eee" }}>
            <input disabled={caregiver} type="checkbox" checked={!!t.completedAt} onChange={() => { completeTask(t.id); refresh(); vibrate(10); }} />
            <div style={{ flex: 1, textDecoration: t.completedAt ? "line-through" : "none", color: t.completedAt ? "#888" : undefined }}>{t.title}</div>
            <button disabled={caregiver} onClick={() => { const in5 = new Date(Date.now() + 5*60*1000).toISOString(); localStorage.setItem(`snooze.${t.id}`, in5); refresh(); vibrate(10); }} style={{ padding: "6px 10px" }}>Snooze 5m</button>
            <button disabled={caregiver} onClick={() => { removeTask(t.id); refresh(); }} style={{ padding: "6px 10px" }}>Delete</button>
          </li>
        ))}
        {tasks.length === 0 && <li style={{ color: "#666", padding: 12 }}>No tasks yet.</li>}
      </ul>
    </main>
  );
}


