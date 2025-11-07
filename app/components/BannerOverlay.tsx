"use client";
import React from "react";

export function BannerOverlay({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div style={{ position: "fixed", top: 60, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div role="status" aria-live="polite" style={{ background: "#111827", color: "#fff", padding: "8px 12px", borderRadius: 8, boxShadow: "0 10px 30px rgba(0,0,0,0.22)" }}>
        {message}
      </div>
    </div>
  );
}


