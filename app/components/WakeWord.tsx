"use client";
import React from "react";
import { useFlags } from "../state/FeatureFlagsContext";
import { useSettings } from "../state/SettingsContext";

export function WakeWord() {
  const { wakeWord } = useFlags() as any;
  const { caregiver, recordingConsent } = useSettings();
  React.useEffect(() => {
    if (!wakeWord || caregiver || !recordingConsent) return;
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.continuous = true; rec.interimResults = true; rec.lang = "en-US";
    rec.onresult = (e: any) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) text += e.results[i][0].transcript + " ";
      const lc = text.toLowerCase();
      if (lc.includes("hey remora") || lc.includes("remora")) {
        try { rec.stop(); } catch {}
        window.location.href = "/voice?wake=1";
      }
    };
    try { rec.start(); } catch {}
    return () => { try { rec.stop(); } catch {} };
  }, [wakeWord, caregiver, recordingConsent]);
  return null;
}


