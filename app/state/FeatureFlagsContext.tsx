"use client";
import React, { createContext, useContext, useMemo, useState } from "react";

type Flags = {
  sttEngine: "webSpeech" | "whisper";
  faceDetection: boolean;
  objectDetection: boolean;
  wakeWord?: boolean;
  setSttEngine(v: "webSpeech" | "whisper"): void;
  setFaceDetection(v: boolean): void;
  setObjectDetection(v: boolean): void;
  setWakeWord?(v: boolean): void;
};

const Ctx = createContext<Flags | null>(null);

export function FeatureFlagsProvider({ children }: { children: React.ReactNode }) {
  const [sttEngine, setSttEngine] = useState<"webSpeech" | "whisper">(() => {
    if (typeof window === "undefined") return "webSpeech";
    return (localStorage.getItem("flags.sttEngine") as any) || "webSpeech";
  });
  const [faceDetection, setFaceDetection] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const v = localStorage.getItem("flags.faceDetection");
    return v == null ? true : v === "1";
  });
  const [objectDetection, setObjectDetection] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const v = localStorage.getItem("flags.objectDetection");
    return v === "1";
  });
  const [wakeWord, setWakeWord] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const v = localStorage.getItem("flags.wakeWord");
    return v === "1";
  });
  const set = (v: "webSpeech" | "whisper") => {
    setSttEngine(v);
    if (typeof window !== "undefined") localStorage.setItem("flags.sttEngine", v);
  };
  const setFD = (v: boolean) => { setFaceDetection(v); if (typeof window !== "undefined") localStorage.setItem("flags.faceDetection", v ? "1" : "0"); };
  const setOD = (v: boolean) => { setObjectDetection(v); if (typeof window !== "undefined") localStorage.setItem("flags.objectDetection", v ? "1" : "0"); };
  const setWW = (v: boolean) => { setWakeWord(v); if (typeof window !== "undefined") localStorage.setItem("flags.wakeWord", v ? "1" : "0"); };
  const value = useMemo(() => ({ sttEngine, faceDetection, objectDetection, wakeWord, setSttEngine: set, setFaceDetection: setFD, setObjectDetection: setOD, setWakeWord: setWW }), [sttEngine, faceDetection, objectDetection, wakeWord]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFlags() {
  const v = useContext(Ctx);
  if (!v) throw new Error("FeatureFlagsProvider missing");
  return v;
}


