"use client";
import { useEffect, useRef, useState } from "react";
import { detectObjectsFromCanvas } from "../lib/vision";
import { addCapture, listCaptures, type Capture, type PersonTag } from "../lib/captures";

export default function IngestPage() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [story, setStory] = useState<string>("");
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [objects, setObjects] = useState<Array<{ label: string; score: number; box: { x: number; y: number; width: number; height: number } }>>([]);
  const [peopleTags, setPeopleTags] = useState<PersonTag[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    (async () => {
      setCaptures(await listCaptures());
      try {
        const r = await fetch('/api/story');
        const d = await r.json();
        setStory(d.story || "");
      } catch {}
    })();
  }, []);

  async function submit() {
    if (!text.trim()) return;
    setStatus("Saving…");
    const res = await fetch("/api/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (res.ok) setStatus("Saved. Index rebuilt.");
    else setStatus("Failed to save.");
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      setSelectedImage(url);
      // defer detection until image drawn
      setTimeout(runDetection, 0);
    };
    reader.readAsDataURL(f);
  }

  async function runDetection() {
    const url = selectedImage;
    if (!url) return;
    const img = new Image();
    img.onload = async () => {
      const c = canvasRef.current!;
      c.width = img.width; c.height = img.height;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      const det = await detectObjectsFromCanvas(c);
      setObjects(det);
      setPeopleTags(det.filter(d => /person/i.test(d.label)).map(d => ({ name: "", relationship: "", box: d.box })));
    };
    img.src = url;
  }

  async function saveCapture() {
    if (!selectedImage) return;
    const cap = await addCapture({ dataUrl: selectedImage, objects, people: peopleTags, notes: null });
    setCaptures([cap, ...captures]);
    setSelectedImage(null);
    setObjects([]);
    setPeopleTags([]);
  }

  return (
    <main>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Ingest Story</h1>
      {story && (
        <div style={{ marginBottom: 12, color: "#555", fontSize: 13 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Current Story</div>
          <div style={{ whiteSpace: "pre-wrap", background: "#fafafa", padding: 8, borderRadius: 8, border: "1px solid #eee" }}>{story}</div>
        </div>
      )}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste the life story here…"
        rows={18}
        style={{ width: "100%", padding: 10, border: "1px solid #ccc", borderRadius: 8 }}
      />
      <div style={{ marginTop: 8 }}>
        <button onClick={submit} style={{ padding: "10px 14px" }}>Save</button>
        <span style={{ marginLeft: 12, fontSize: 12, color: "#555" }}>{status}</span>
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 700, marginTop: 20, marginBottom: 8 }}>Add Photos</h2>
      <input type="file" accept="image/*" onChange={onFileChange} />
      {selectedImage && (
        <div style={{ marginTop: 8, display: "grid", gridTemplateColumns: "1fr", gap: 8 }}>
          <canvas ref={canvasRef} style={{ width: "100%", border: "1px solid #eee", borderRadius: 8 }} />
          {objects.length > 0 && (
            <div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Detected Objects</div>
              <ul style={{ listStyle: "none", padding: 0 }}>
                {objects.map((o, i) => (
                  <li key={i} style={{ fontSize: 13, color: "#333", marginBottom: 4 }}>{o.label} {(o.score * 100).toFixed(0)}%</li>
                ))}
              </ul>
            </div>
          )}
          {peopleTags.length > 0 && (
            <div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>People Annotations</div>
              {peopleTags.map((p, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                  <input placeholder="Name" value={p.name} onChange={(e) => setPeopleTags(tags => tags.map((t, idx) => idx === i ? { ...t, name: e.target.value } : t))} />
                  <input placeholder="Relationship" value={p.relationship || ""} onChange={(e) => setPeopleTags(tags => tags.map((t, idx) => idx === i ? { ...t, relationship: e.target.value } : t))} />
                </div>
              ))}
            </div>
          )}
          <div>
            <button onClick={saveCapture} style={{ padding: "10px 14px" }}>Save Photo</button>
          </div>
        </div>
      )}

      {captures.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Saved Photos</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 8 }}>
            {captures.map((c) => (
              <div key={c.id} style={{ border: "1px solid #eee", borderRadius: 8, overflow: "hidden" }}>
                <img src={c.dataUrl} alt="capture" style={{ width: "100%", height: 120, objectFit: "cover" }} />
                <div style={{ padding: 8 }}>
                  <div style={{ fontSize: 12, color: "#666" }}>{new Date(c.createdAt).toLocaleString()}</div>
                  {c.people.length > 0 && <div style={{ fontSize: 12, marginTop: 4 }}>People: {c.people.map(p => p.name || "(unknown)").filter(Boolean).join(', ')}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}


