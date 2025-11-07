"use client";
import React from "react";

export function RecordingIndicator({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div style={{ position: "fixed", top: 10, right: 10, background: "#ef4444", color: "#fff", padding: "6px 10px", borderRadius: 999, boxShadow: "0 4px 12px rgba(0,0,0,0.2)" }}>
      ● Recording
    </div>
  );
}


