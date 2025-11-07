"use client";
import React from "react";
import { listTasks } from "../lib/tasks";
import { secureSet } from "../lib/secureidb";

export function ReminderDaemon() {
  React.useEffect(() => {
    let mounted = true;
    const tick = async () => {
      if (!mounted) return;
      if (Notification.permission !== "granted") return;
      const tasks = listTasks();
      const now = Date.now();
      for (const t of tasks) {
        if (!t.dueAt || t.completedAt) continue;
        const due = Date.parse(t.dueAt);
        if (!Number.isFinite(due) || due - now > 0) continue;
        const key = `reminded.${t.id}`;
        if (localStorage.getItem(key) === "1") continue;
        const reg = await navigator.serviceWorker?.ready;
        if (reg?.showNotification) reg.showNotification("Remora", { body: `Reminder: ${t.title}` });
        else new Notification("Remora", { body: `Reminder: ${t.title}` });
        localStorage.setItem(key, "1");
      }
    };
    const id = setInterval(tick, 30_000);
    tick();
    // Context-aware nudge: once per afternoon, notify about open tasks
    const nudge = async () => {
      const h = new Date().getHours();
      if (h >= 15 && h <= 17 && Notification.permission === "granted") {
        const open = listTasks().filter((t) => !t.completedAt).length;
        if (open > 0 && localStorage.getItem("nudge.afternoon") !== new Date().toDateString()) {
          const reg = await navigator.serviceWorker?.ready;
          const body = `${open} open task${open > 1 ? "s" : ""}`;
          if (reg?.showNotification) reg.showNotification("Remora", { body }); else new Notification("Remora", { body });
          localStorage.setItem("nudge.afternoon", new Date().toDateString());
          secureSet("nudge.last", { time: Date.now(), count: open });
        }
      }
    };
    const nid = setInterval(nudge, 60_000);
    return () => { mounted = false; clearInterval(id); };
  }, []);
  return null;
}


