"use client";
import { useEffect, useRef, useState } from "react";
import { useSettings } from "../state/SettingsContext";
import { useFlags } from "../state/FeatureFlagsContext";
import { computeEmbeddingFromImageData, cosineSimilarity, listPeople } from "../lib/people";
import { arcFaceEmbedding } from "../lib/face";
import { classifySceneFromCanvas, detectObjectsFromCanvas, DetectedObject } from "../lib/vision";

type Box = { x: number; y: number; width: number; height: number };

export default function CameraPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const [running, setRunning] = useState(false);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [roi, setRoi] = useState<Box | null>(null);
  const { privacyBlurFaces } = useSettings();
  const { faceDetection, objectDetection } = useFlags() as any;
  const [labels, setLabels] = useState<string[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastDetectRef = useRef<number>(0);
  const lastObjRef = useRef<number>(0);
  const [objects, setObjects] = useState<DetectedObject[]>([]);
  const [scene, setScene] = useState<string>("");

  async function start() {
    if (running) return;
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    if (!videoRef.current) return;
    videoRef.current.srcObject = stream;
    await videoRef.current.play();
    setRunning(true);
  }

  function stop() {
    setRunning(false);
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }

  useEffect(() => {
    const draw = () => {
      const v = videoRef.current;
      const c = canvasRef.current;
      const o = overlayRef.current;
      if (v && c && o && v.videoWidth && v.videoHeight) {
        if (c.width !== v.videoWidth) {
          c.width = v.videoWidth; c.height = v.videoHeight;
          o.width = v.videoWidth; o.height = v.videoHeight;
        }
        const g = c.getContext("2d")!;
        g.drawImage(v, 0, 0, c.width, c.height);

        const og = o.getContext("2d")!;
        og.clearRect(0, 0, o.width, o.height);
        og.strokeStyle = "#0ea5e9"; og.lineWidth = 2;
        for (let i = 0; i < boxes.length; i++) {
          const b = boxes[i];
          const label = labels[i];
          // If person opted out, always redact
          const optedOut = label?.startsWith("[opt-out]");
          if (privacyBlurFaces || optedOut) {
            og.fillStyle = "rgba(0,0,0,0.35)";
            og.fillRect(b.x, b.y, b.width, b.height);
          }
          og.strokeRect(b.x, b.y, b.width, b.height);
          if (label) {
            og.fillStyle = "#0ea5e9";
            og.font = "12px system-ui, -apple-system";
            og.fillText(label, b.x + 4, b.y - 4);
          }
        }
        if (roi) {
          og.strokeStyle = "#10b981";
          og.strokeRect(roi.x, roi.y, roi.width, roi.height);
        }
        // Draw objects
        for (const obj of objects) {
          og.strokeStyle = "#f59e0b";
          og.strokeRect(obj.box.x, obj.box.y, obj.box.width, obj.box.height);
          og.fillStyle = "#f59e0b";
          og.font = "12px system-ui, -apple-system";
          og.fillText(`${obj.label} ${(obj.score*100|0)}%`, obj.box.x + 4, obj.box.y + obj.box.height + 12);
        }
        if (scene) {
          og.fillStyle = "#111827";
          og.fillRect(8, 8, 140, 20);
          og.fillStyle = "#ffffff";
          og.font = "12px system-ui, -apple-system";
          og.fillText(scene, 12, 23);
        }
      }

      const now = performance.now();
      if (running && faceDetection && now - lastDetectRef.current > 200) {
        lastDetectRef.current = now;
        detectFaces();
        recognizeFaces();
      }
      if (running && objectDetection && now - lastObjRef.current > 900) {
        lastObjRef.current = now;
        runVision();
      }
      rafRef.current = requestAnimationFrame(draw);
    };
    if (running) rafRef.current = requestAnimationFrame(draw);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [running, boxes, roi, privacyBlurFaces, faceDetection]);

  async function detectFaces() {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    // Use FaceDetector if available (Chromium). Types may be missing; cast to any.
    const FD: any = (globalThis as any).FaceDetector ? new (globalThis as any).FaceDetector({ fastMode: true }) : null;
    if (FD) {
      try {
        const faces = await FD.detect(v);
        const mapped = faces.map((f: any) => ({ x: f.boundingBox.x, y: f.boundingBox.y, width: f.boundingBox.width, height: f.boundingBox.height }));
        setBoxes(mapped);
        return;
      } catch {}
    }
    // Fallback: approximate face boxes from detected "person" objects upper third
    try {
      const objs = await detectObjectsFromCanvas(canvasRef.current!);
      const people = objs.filter(o => /person/i.test(o.label));
      const mapped = people.map(o => ({ x: o.box.x, y: o.box.y, width: o.box.width, height: Math.max(8, Math.floor(o.box.height / 3)) }));
      setBoxes(mapped);
    } catch {}
  }

  async function runVision() {
    const c = canvasRef.current;
    if (!c) return;
    // object detection
    const objs = await detectObjectsFromCanvas(c);
    setObjects(objs.slice(0, 5));
    // scene classification
    const label = await classifySceneFromCanvas(c);
    setScene(label);
  }

  async function recognizeFaces() {
    const v = videoRef.current, c = canvasRef.current;
    if (!v || !c || boxes.length === 0) { setLabels([]); return; }
    const g = c.getContext("2d")!;
    const enrolled = listPeople();
    const out: string[] = [];
    for (const b of boxes) {
      // draw current frame
      g.drawImage(v!, 0, 0, c.width, c.height);
      const crop = g.getImageData(Math.max(0, b.x), Math.max(0, b.y), Math.max(1, b.width), Math.max(1, b.height));
      let emb = await arcFaceEmbedding(crop);
      if (!emb) emb = computeEmbeddingFromImageData(crop, 16);
      let bestName = ""; let bestScore = 0; let opted = false;
      for (const p of enrolled) {
        const s = cosineSimilarity(emb, p.embedding);
        if (s > bestScore) { bestScore = s; bestName = p.name; opted = p.optedOut; }
      }
      if (bestScore > 0.9) out.push(opted ? `[opt-out] ${bestName}` : bestName); else out.push("");
    }
    setLabels(out);
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const sx = e.clientX - r.left; const sy = e.clientY - r.top;
    setRoi({ x: sx, y: sy, width: 0, height: 0 });
  }
  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!roi) return;
    const r = (e.target as HTMLCanvasElement).getBoundingClientRect();
    const sx = e.clientX - r.left; const sy = e.clientY - r.top;
    setRoi({ x: roi.x, y: roi.y, width: sx - roi.x, height: sy - roi.y });
  }
  function onPointerUp() {
    // finalize ROI (keep as-is)
  }

  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Camera</h1>
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
        {!running ? <button onClick={start} style={{ padding: "10px 14px" }}>Start</button> : <button onClick={stop} style={{ padding: "10px 14px" }}>Stop</button>}
      </div>
      <div style={{ position: "relative", maxWidth: 900 }}>
        <video ref={videoRef} playsInline muted style={{ width: "100%", display: "block", background: "#000" }} />
        <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
        <canvas ref={overlayRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", touchAction: "none" }} />
      </div>
      <p style={{ marginTop: 8, color: "#555", fontSize: 12 }}>Tip: Drag to set ROI (green). Faces (if detected) show in blue.</p>
    </main>
  );
}


