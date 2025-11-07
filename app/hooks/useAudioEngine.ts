"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type STTEngine = "webSpeech" | "whisper"; // whisper placeholder
import { useFlags } from "../state/FeatureFlagsContext";
import { useSettings } from "../state/SettingsContext";
import { useAppContext } from "../state/ContextContext";
import { downsamplePCM, concatFloat32 } from "../lib/audio";
import { transcribePCM16k } from "../lib/whisper";

export function useAudioEngine() {
  const [isListening, setIsListening] = useState(false);
  const { sttEngine, setSttEngine } = useFlags();
  const { recordingConsent } = useSettings();
  const { device } = useAppContext();
  const [engine, setEngine] = useState<STTEngine>(sttEngine);
  const [partial, setPartial] = useState("");
  const [finalText, setFinalText] = useState("");
  const [level, setLevel] = useState(0);

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastSpeechTimeRef = useRef<number>(0);
  const sessionStartRef = useRef<number>(0);
  const maxSessionMsRef = useRef<number>(25_000);
  const silenceMsRef = useRef<number>(900);
  const vadThresholdRef = useRef<number>(0.02);

  const recogRef = useRef<any>(null);
  const procRef = useRef<ScriptProcessorNode | null>(null);
  const pcmChunksRef = useRef<Float32Array[]>([]);
  const tickIdRef = useRef<number | null>(null);

  const computeLevel = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const buf = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = buf[i] || 0;
      sum += v * v;
    }
    const rms = Math.sqrt(Math.max(1e-12, sum / buf.length));
    setLevel(rms);
    const now = performance.now();
    if (rms > vadThresholdRef.current) lastSpeechTimeRef.current = now;
  }, []);

  const loop = useCallback(() => {
    computeLevel();
    const now = performance.now();
    if (isListening && lastSpeechTimeRef.current > 0 && now - lastSpeechTimeRef.current > silenceMsRef.current) {
      // silence timeout → auto stop, promote partial to final when needed
      if (partial && !finalText) {
        setFinalText(partial);
        setPartial("");
      }
      stop();
    }
    if (isListening && sessionStartRef.current > 0 && now - sessionStartRef.current > maxSessionMsRef.current) {
      if (partial && !finalText) { setFinalText(partial); setPartial(""); }
      stop();
    }
    rafRef.current = requestAnimationFrame(loop);
  }, [computeLevel, isListening, partial, finalText]);

  const startMic = useCallback(async () => {
    if (mediaStreamRef.current) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true }, video: false });
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    source.connect(analyser);
    mediaStreamRef.current = stream;
    audioCtxRef.current = ctx;
    analyserRef.current = analyser;
  }, []);

  const stopMic = useCallback(() => {
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") audioCtxRef.current.close();
    audioCtxRef.current = null;
    analyserRef.current = null;
  }, []);

  const startWebSpeech = useCallback(() => {
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";
    rec.onresult = (e: any) => {
      let interim = "";
      let finalAcc = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalAcc += res[0].transcript;
        else interim += res[0].transcript;
      }
      if (interim) setPartial(interim.trim());
      if (finalAcc) {
        setFinalText(finalAcc.trim());
        setPartial("");
      }
    };
    rec.onerror = () => {};
    rec.onend = () => {};
    rec.start();
    recogRef.current = rec;
  }, []);

  const stopWebSpeech = useCallback(() => {
    try { recogRef.current?.stop(); } catch {}
    recogRef.current = null;
  }, []);

  const start = useCallback(async () => {
    if (!recordingConsent) { return; }
    await startMic();
    setIsListening(true);
    lastSpeechTimeRef.current = performance.now();
    sessionStartRef.current = performance.now();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(loop);
    if (engine === "webSpeech") startWebSpeech();
    if (engine === "whisper") {
      const ctx = audioCtxRef.current!;
      const source = ctx.createMediaStreamSource(mediaStreamRef.current!);
      const proc = ctx.createScriptProcessor(2048, 1, 1);
      proc.onaudioprocess = (e) => {
        const input = e.inputBuffer.getChannelData(0);
        const ds = downsamplePCM(input, e.inputBuffer.sampleRate, 16000);
        pcmChunksRef.current.push(ds);
      };
      source.connect(proc);
      // Keep the processing graph silent to the user while allowing the processor to run
      const silent = ctx.createGain();
      silent.gain.value = 0;
      proc.connect(silent);
      silent.connect(ctx.destination);
      procRef.current = proc;
      const tick = async () => {
        try {
          if (!isListening) return;
          const buf = concatFloat32(pcmChunksRef.current);
          if (buf.length > 16000) {
            const tail = buf.slice(Math.max(0, buf.length - 16000 * 5));
            const text = await transcribePCM16k(tail);
            if (text && typeof text === "string") setPartial(text.trim());
          }
        } catch {}
        tickIdRef.current = window.setTimeout(tick, 1200) as any;
      };
      tick();
    }
  }, [engine, loop, startMic, startWebSpeech, recordingConsent]);

  const stop = useCallback(() => {
    setIsListening(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (engine === "webSpeech") stopWebSpeech();
    if (engine === "whisper") {
      if (tickIdRef.current) { clearTimeout(tickIdRef.current); tickIdRef.current = null; }
      if (procRef.current) { try { procRef.current.disconnect(); } catch {} procRef.current = null; }
      if (partial && !finalText) setFinalText(partial);
      pcmChunksRef.current = [];
    }
    stopMic();
  }, [engine, stopMic, stopWebSpeech, partial, finalText]);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  // Adaptive thresholds based on device capabilities
  useEffect(() => {
    const lowMem = (device.mem || 0) && (device.mem as number) < 4;
    const lowCore = (device.cores || 0) && (device.cores as number) <= 4;
    const batteryLow = device.battery && device.battery.level < 0.2 && !device.battery.charging;
    if (lowMem || lowCore || batteryLow) {
      silenceMsRef.current = 700; // shorter session
      vadThresholdRef.current = 0.03; // slightly stricter
    } else {
      silenceMsRef.current = 900;
      vadThresholdRef.current = 0.02;
    }
  }, [device.mem, device.cores, device.battery?.level, device.battery?.charging]);

  const speak = useCallback((text: string, rate = 1) => {
    if (typeof window === "undefined") return;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }, []);

  return {
    isListening,
    engine,
    setEngine: (e: STTEngine) => { setEngine(e); setSttEngine(e); },
    partial,
    finalText,
    setFinalText,
    level,
    start,
    stop,
    speak,
  };
}


