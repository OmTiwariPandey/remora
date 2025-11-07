"use client";
import React from "react";
import { logEvent } from "../lib/audit";

export function PerfMetrics() {
  React.useEffect(() => {
    try {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (nav) {
        logEvent("perf.navigation", { ttfb: nav.responseStart, domContentLoaded: nav.domContentLoadedEventEnd, load: nav.loadEventEnd });
      }
      const po = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          logEvent(`perf.${e.entryType}`, { name: (e as any).name, start: e.startTime, dur: e.duration });
        }
      });
      try { po.observe({ type: "paint", buffered: true } as any); } catch {}
      try { po.observe({ type: "longtask", buffered: true } as any); } catch {}
    } catch {}
  }, []);
  return null;
}


