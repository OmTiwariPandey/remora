"use client";
import { useSettings } from "../state/SettingsContext";
import Link from "next/link";

export default function CaregiverPage() {
  const { caregiver } = useSettings();
  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Caregiver View</h1>
      {!caregiver && <div style={{ color: "#b45309", marginBottom: 12 }}>Caregiver mode is off. Enable it in Settings.</div>}
      <p style={{ color: "#555" }}>This view is read-only. Use the Tasks and Timeline for status.</p>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <Link href="/tasks">Tasks</Link>
        <Link href="/timeline">Timeline</Link>
      </div>
    </main>
  );
}


