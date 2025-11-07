"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAudioEngine } from "../hooks/useAudioEngine";
import { vibrate } from "../lib/haptics";
import { parseIntent } from "../lib/intent";
import { routeIntent } from "../lib/router";
import { useSettings } from "../state/SettingsContext";
import { LiveTranscriptOverlay } from "../components/LiveTranscriptOverlay";
import { RecordingIndicator } from "../components/RecordingIndicator";
import { BannerOverlay } from "../components/BannerOverlay";

export default function VoicePage() {
  const audio = useAudioEngine();
  const [banner, setBanner] = useState<string | null>(null);
  const { caregiver, recordingConsent } = useSettings();
  const params = useSearchParams();

  useEffect(() => {
    const wake = params.get("wake");
    if (wake && !audio.isListening && !caregiver && recordingConsent) {
      audio.start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, caregiver, recordingConsent]);

  useEffect(() => {
    if (audio.finalText) {
      const intent = parseIntent(audio.finalText);
      routeIntent(intent, { speak: (t) => audio.speak(t), banner: (m) => setBanner(m) });
      vibrate([8, 20, 8]);
      audio.setFinalText("");
    }
  }, [audio, audio.finalText]);

  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Voice</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {!audio.isListening ? (
          <button onClick={audio.start} disabled={caregiver || !recordingConsent} style={{ padding: "12px 16px" }}>Start Listening</button>
        ) : (
          <button onClick={audio.stop} style={{ padding: "12px 16px" }}>Stop</button>
        )}
        <select value={audio.engine} onChange={(e) => audio.setEngine(e.target.value as any)}>
          <option value="webSpeech">Web Speech</option>
          <option value="whisper">Whisper (coming soon)</option>
        </select>
      </div>
      <div style={{ marginTop: 14, fontSize: 14, color: "#444" }}>
        Partial: <span style={{ fontWeight: 600 }}>{audio.partial}</span>
      </div>
      {(caregiver || !recordingConsent) && (
        <div style={{ marginTop: 8, color: "#b45309", fontSize: 12 }}>
          {caregiver ? "Caregiver mode: voice input disabled." : "Please enable microphone consent in Settings."}
        </div>
      )}
      <RecordingIndicator active={audio.isListening} />
      <BannerOverlay message={banner} />
      <LiveTranscriptOverlay show={audio.isListening} transcript={audio.partial} level={audio.level} />
    </main>
  );
}


