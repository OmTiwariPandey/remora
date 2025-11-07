"use client";
import React from "react";

export function WarmupDaemon() {
  React.useEffect(() => {
    try { window.speechSynthesis.getVoices(); } catch {}
    // Pre-initialize and close an AudioContext to speed future opens
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      setTimeout(() => { try { ctx.close(); } catch {} }, 200);
    } catch {}
  }, []);
  return null;
}


