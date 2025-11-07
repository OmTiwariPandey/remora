"use client";
import { addTask } from "../lib/tasks";

export default function FixturesPage() {
  async function seedTasks() {
    addTask("Buy milk");
    addTask("Call mom");
    addTask("Book dentist appointment");
    alert("Seeded tasks.");
  }
  async function seedStory() {
    const demo = `Alice was born in 1990. She grew up in Seattle. She loves hiking in the Cascades.`;
    await fetch("/api/ingest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: demo }) });
    alert("Seeded story and rebuilt index.");
  }
  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Fixtures</h1>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={seedTasks} style={{ padding: "10px 14px" }}>Seed Tasks</button>
        <button onClick={seedStory} style={{ padding: "10px 14px" }}>Seed Story</button>
      </div>
    </main>
  );
}


