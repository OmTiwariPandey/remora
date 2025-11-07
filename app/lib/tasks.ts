import { logEvent } from "../lib/audit";
export type Task = {
  id: string;
  title: string;
  notes?: string | null;
  dueAt?: string | null; // ISO
  completedAt?: string | null; // ISO
  createdAt: string; // ISO
};

function loadAll(): Task[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem("tasks") || "[]"); } catch { return []; }
}

function saveAll(tasks: Task[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

export function listTasks(): Task[] { return loadAll(); }

export function addTask(title: string, notes?: string | null, dueAt?: string | null): Task {
  const t: Task = { id: crypto.randomUUID(), title, notes: notes ?? null, dueAt: dueAt ?? null, completedAt: null, createdAt: new Date().toISOString() };
  const arr = loadAll();
  arr.unshift(t);
  saveAll(arr);
  logEvent("task.add", { id: t.id, title });
  return t;
}

export function completeTask(id: string): void {
  const arr = loadAll();
  const idx = arr.findIndex((t) => t.id === id);
  if (idx >= 0) arr[idx].completedAt = new Date().toISOString();
  saveAll(arr);
  logEvent("task.complete", { id });
}

export function removeTask(id: string): void {
  const arr = loadAll().filter((t) => t.id !== id);
  saveAll(arr);
  logEvent("task.remove", { id });
}


