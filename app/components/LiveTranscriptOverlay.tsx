"use client";
import React from "react";

export function LiveTranscriptOverlay({
  show,
  transcript,
  level,
}: {
  show: boolean;
  transcript: string;
  level: number;
}) {
  if (!show || !transcript) return null;
  const scale = 1 + Math.min(2, level * 12);
  return (
    <div style={{ position: "fixed", left: 0, right: 0, bottom: 20, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div role="status" aria-live="polite" style={{ padding: "8px 14px", background: "rgba(255,255,255,0.8)", borderRadius: 999, boxShadow: "0 4px 16px rgba(0,0,0,0.15)", backdropFilter: "blur(8px)", maxWidth: 600 }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>{transcript}</span>
        </div>
        <div style={{ width: 40, height: 40, background: "#0ea5e933", borderRadius: 999, transform: `scale(${scale})`, transition: "transform 100ms ease-in-out" }} />
      </div>
    </div>
  );
}


