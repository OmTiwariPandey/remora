"use client";
import React from "react";
import { secureSet, secureGet } from "../lib/secureidb";

type ModelState = { name: string; status: "not_installed" | "installed" | "verifying" | "active"; url?: string; sha256?: string; size?: number };

export default function ModelsPage() {
  const [phi3, setPhi3] = React.useState<ModelState>({ name: "Phi-3", status: "not_installed" });
  // Hydrate from localStorage after mount to avoid SSR/client mismatch
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("model.phi3");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.status === "string") {
          // If we crashed/reloaded during download, unstick the UI
          if (parsed.status === "verifying") setPhi3({ ...parsed, status: "not_installed", size: undefined });
          else setPhi3(parsed);
        }
      }
    } catch {}
  }, []);
  // On mount, detect if a GGUF model is already saved and mark as installed
  React.useEffect(() => {
    (async () => {
      try {
        const b64 = await secureGet<string>("model.phi3.gguf");
        if (b64 && (phi3.status === "not_installed" || phi3.status === "verifying")) {
          setPhi3((s) => ({ ...s, status: "installed" }));
        }
      } catch {}
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useEffect(() => { try { localStorage.setItem("model.phi3", JSON.stringify(phi3)); } catch {} }, [phi3]);

  async function download() {
    if (!phi3.url) return;
    setPhi3((s) => ({ ...s, status: "verifying" }));
    try {
      const res = await fetch(phi3.url);
      if (!res.ok || !res.body) throw new Error("download failed");
      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.length;
          setPhi3((s) => ({ ...s, size: received }));
        }
      }
      const total = new Uint8Array(received);
      let offset = 0;
      for (const c of chunks) { total.set(c, offset); offset += c.length; }
      // verify sha256 if provided
      if (phi3.sha256) {
        const hashBuf = await crypto.subtle.digest("SHA-256", total);
        const hex = Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, "0")).join("");
        if (hex.toLowerCase() !== phi3.sha256.toLowerCase()) throw new Error("sha256 mismatch");
      }
      // store encrypted in secure IndexedDB as base64
      const b64 = btoa(String.fromCharCode(...total));
      await secureSet("model.phi3.gguf", b64);
      setPhi3((s) => ({ ...s, status: "installed" }));
    } catch (e) {
      alert("Download/verify failed");
      setPhi3((s) => ({ ...s, status: "not_installed" }));
    }
  }
  // Auto-activate when installed
  React.useEffect(() => {
    if (phi3.status === "installed") {
      setPhi3((s) => ({ ...s, status: "active" }));
    }
  }, [phi3.status]);

  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Models</h1>
      <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
        <div style={{ fontWeight: 700 }}>Phi-3 (GGUF)</div>
        <div style={{ fontSize: 12, color: "#666" }}>Status: {phi3.status}</div>
        <input value={phi3.url || ""} onChange={(e) => setPhi3((s) => ({ ...s, url: e.target.value }))} placeholder="GGUF URL" style={{ marginTop: 8, width: "100%", padding: 8, border: "1px solid #ccc", borderRadius: 6 }} />
        <input value={phi3.sha256 || ""} onChange={(e) => setPhi3((s) => ({ ...s, sha256: e.target.value }))} placeholder="Expected SHA-256 (optional)" style={{ marginTop: 8, width: "100%", padding: 8, border: "1px solid #ccc", borderRadius: 6 }} />
        {phi3.size ? <div style={{ fontSize: 12, color: "#666", marginTop: 6 }}>Downloaded {(phi3.size / (1024*1024)).toFixed(2)} MB</div> : null}
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button onClick={download} disabled={!phi3.url || phi3.status === "verifying"} style={{ padding: "8px 12px" }}>Download</button>
        </div>
        {phi3.status === "active" && (
          <div style={{ marginTop: 8, fontSize: 12, color: "#059669" }}>Model is active and ready.</div>
        )}
      </div>
    </main>
  );
}


