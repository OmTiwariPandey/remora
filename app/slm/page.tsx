"use client";
import React from "react";

export default function SLMPage() {
  const [prompt, setPrompt] = React.useState("Summarize Remora in one sentence.");
  const [out, setOut] = React.useState("");

  async function run() {
    setOut("");
    try {
      const { CreateMLCEngine } = await import("@mlc-ai/web-llm");
      const engine = await CreateMLCEngine("Phi-3-mini-4k-instruct-q4f16_1-MLC", { gpuDetectionForceEnabled: true });
      const stream = await engine.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        stream: true,
      } as any);
      for await (const chunk of stream) {
        const delta = chunk?.choices?.[0]?.delta?.content || "";
        if (delta) setOut((s) => s + delta);
      }
    } catch {
      setOut("Streaming engine unavailable in this browser.");
    }
  }

  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>SLM (WebGPU)</h1>
      <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={5} style={{ width: "100%", padding: 10, border: "1px solid #ccc", borderRadius: 8 }} />
      <div style={{ marginTop: 8 }}>
        <button onClick={run} style={{ padding: "10px 14px" }}>Run</button>
      </div>
      <pre style={{ marginTop: 12, background: "#fafafa", padding: 10, borderRadius: 8, whiteSpace: "pre-wrap" }}>{out}</pre>
    </main>
  );
}


