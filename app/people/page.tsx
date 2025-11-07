"use client";
import { useEffect, useRef, useState } from "react";
import { Person, addPerson, listPeople, removePerson, updatePerson, computeEmbeddingFromImageData } from "../lib/people";
import { arcFaceEmbedding } from "../lib/face";

export default function PeoplePage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [running, setRunning] = useState(false);
  const [name, setName] = useState("");
  const [aliases, setAliases] = useState("");
  const [people, setPeople] = useState<Person[]>([]);

  useEffect(() => { setPeople(listPeople()); }, []);

  async function start() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    if (!videoRef.current) return;
    videoRef.current.srcObject = stream;
    await videoRef.current.play();
    setRunning(true);
  }
  function stop() {
    setRunning(false);
    if (videoRef.current?.srcObject) (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
  }

  async function enroll() {
    if (!name.trim() || !videoRef.current) return;
    const v = videoRef.current;
    const c = canvasRef.current!;
    if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
    const g = c.getContext("2d")!;
    g.drawImage(v, 0, 0, c.width, c.height);
    // Use full frame as placeholder crop (simple)
    const img = g.getImageData(0, 0, c.width, c.height);
    let emb = await arcFaceEmbedding(img);
    if (!emb) emb = computeEmbeddingFromImageData(img, 16);
    const thumb = c.toDataURL("image/jpeg", 0.75);
    addPerson({ name: name.trim(), aliases: aliases.split(",").map((s) => s.trim()).filter(Boolean), optedOut: false, embedding: emb, thumbnailDataUrl: thumb });
    setPeople(listPeople());
    setName(""); setAliases("");
  }

  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>People</h1>
      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        {!running ? <button onClick={start} style={{ padding: "8px 12px" }}>Start Camera</button> : <button onClick={stop} style={{ padding: "8px 12px" }}>Stop</button>}
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" style={{ padding: 8, border: "1px solid #ccc", borderRadius: 6 }} />
        <input value={aliases} onChange={(e) => setAliases(e.target.value)} placeholder="Aliases (comma-separated)" style={{ padding: 8, border: "1px solid #ccc", borderRadius: 6, minWidth: 240 }} />
        <button onClick={enroll} disabled={!running || !name.trim()} style={{ padding: "8px 12px" }}>Enroll</button>
      </div>
      <div style={{ position: "relative", maxWidth: 900, marginBottom: 12 }}>
        <video ref={videoRef} playsInline muted style={{ width: "100%", background: "#000" }} />
        <canvas ref={canvasRef} style={{ display: "none" }} />
      </div>
      <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Enrolled</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {people.map((p) => (
          <li key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: "1px solid #eee" }}>
            {p.thumbnailDataUrl && <img src={p.thumbnailDataUrl} alt="thumb" width={40} height={40} style={{ borderRadius: 6, objectFit: "cover" }} />}
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              <div style={{ fontSize: 12, color: "#666" }}>{p.aliases.join(", ")}</div>
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input type="checkbox" checked={p.optedOut} onChange={(e) => { updatePerson(p.id, { optedOut: e.target.checked }); setPeople(listPeople()); }} />
              Opt-out
            </label>
            <button onClick={() => { removePerson(p.id); setPeople(listPeople()); }} style={{ padding: "6px 10px" }}>Delete</button>
          </li>
        ))}
        {people.length === 0 && <li style={{ color: "#666" }}>No people enrolled.</li>}
      </ul>
    </main>
  );
}


