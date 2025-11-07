"use client";
import React from "react";

export function BackgroundSync() {
  React.useEffect(() => {
    (async () => {
      try {
        const reg = await navigator.serviceWorker.register("/task-sw.js", { scope: "/task-sw/" });
        // Attempt one-off sync
        // @ts-ignore
        if ((reg as any).sync) {
          // @ts-ignore
          await (reg as any).sync.register("remora-sync");
        }
        navigator.serviceWorker.addEventListener("message", (e: MessageEvent) => {
          if ((e.data || {}).type === "sync:run") {
            // Placeholder: could flush queued writes
          }
        });
      } catch {}
    })();
  }, []);
  return null;
}


