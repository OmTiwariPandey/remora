"use client";
import { useSettings } from "../state/SettingsContext";
import { useFlags } from "../state/FeatureFlagsContext";

export default function SettingsPage() {
  const { highContrast, largeText, caregiver, privacyBlurFaces, recordingConsent, setHighContrast, setLargeText, setCaregiver, setPrivacyBlurFaces, setRecordingConsent } = useSettings();
  const [notifStatus, setNotifStatus] = React.useState<string>("");
  const [quota, setQuota] = React.useState<{ used: number; quota: number } | null>(null);

  React.useEffect(() => {
    let mounted = true;
    if ("storage" in navigator && (navigator as any).storage?.estimate) {
      (navigator as any).storage.estimate().then((res: any) => {
        if (mounted) setQuota({ used: res.usage || 0, quota: res.quota || 0 });
      }).catch(() => {});
    }
    return () => { mounted = false; };
  }, []);

  async function requestNotifications() {
    try {
      const perm = await Notification.requestPermission();
      setNotifStatus(perm);
    } catch (e) { setNotifStatus("error"); }
  }

  async function sendTestNotification() {
    try {
      const reg = await navigator.serviceWorker?.ready;
      if (reg?.showNotification) await reg.showNotification("Remora", { body: "Test notification" });
      else if (Notification.permission === "granted") new Notification("Remora", { body: "Test notification" });
    } catch {}
  }

  async function purgeTasks() {
    localStorage.removeItem("tasks");
    alert("Cleared tasks.");
  }
  async function purgeStory() {
    await fetch("/api/ingest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: "" }) });
    alert("Cleared story and index.");
  }
  async function purgeLogs() {
    localStorage.removeItem("audit.logs");
    alert("Cleared logs.");
  }
  const { sttEngine, faceDetection, objectDetection, wakeWord, setSttEngine, setFaceDetection, setObjectDetection, setWakeWord } = useFlags() as any;
  return (
    <main>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Settings</h1>
      <section style={{ marginBottom: 18 }}>
        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Accessibility</h2>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input type="checkbox" checked={highContrast} onChange={(e) => setHighContrast(e.target.checked)} />
          High contrast
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
          <input type="checkbox" checked={largeText} onChange={(e) => setLargeText(e.target.checked)} />
          Large text
        </label>
      </section>
      <section style={{ marginBottom: 18 }}>
        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Caregiver</h2>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input type="checkbox" checked={caregiver} onChange={(e) => setCaregiver(e.target.checked)} />
          Enable caregiver read-only mode
        </label>
      </section>
      <section>
        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Feature Flags</h2>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          STT engine:
          <select value={sttEngine} onChange={(e) => setSttEngine(e.target.value as any)}>
            <option value="webSpeech">Web Speech</option>
            <option value="whisper">Whisper (WebGPU)</option>
          </select>
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="checkbox" checked={faceDetection} onChange={(e) => setFaceDetection(e.target.checked)} />
            Enable face detection overlays
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="checkbox" checked={objectDetection} onChange={(e) => setObjectDetection(e.target.checked)} />
            Enable object detection (placeholder)
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="checkbox" checked={!!wakeWord} onChange={(e) => setWakeWord?.(e.target.checked)} />
            Enable wake word ("Remora") via Web Speech
          </label>
        </div>
      </section>
      <section style={{ marginTop: 18 }}>
        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Privacy</h2>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input type="checkbox" checked={privacyBlurFaces} onChange={(e) => setPrivacyBlurFaces(e.target.checked)} />
          Blur/redact faces in camera overlay
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
          <input type="checkbox" checked={recordingConsent} onChange={(e) => setRecordingConsent(e.target.checked)} />
          Consent to microphone recording
        </label>
      </section>
      <section style={{ marginTop: 18 }}>
        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Notifications</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={requestNotifications} style={{ padding: "8px 12px" }}>Request Permission</button>
          <button onClick={sendTestNotification} style={{ padding: "8px 12px" }}>Send Test</button>
          {notifStatus && <span style={{ alignSelf: "center", color: "#555" }}>Status: {notifStatus}</span>}
        </div>
      </section>
      <section style={{ marginTop: 18 }}>
        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Storage</h2>
        {quota ? (
          <div style={{ color: "#555" }}>
            Used {(quota.used / (1024*1024)).toFixed(2)} MB of {(quota.quota / (1024*1024)).toFixed(2)} MB
          </div>
        ) : (
          <div style={{ color: "#555" }}>No storage info available.</div>
        )}
      </section>
      <section style={{ marginTop: 18 }}>
        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>Purge</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={purgeTasks} style={{ padding: "8px 12px" }}>Clear Tasks</button>
          <button onClick={purgeStory} style={{ padding: "8px 12px" }}>Clear Story/Index</button>
          <button onClick={purgeLogs} style={{ padding: "8px 12px" }}>Clear Logs</button>
        </div>
      </section>
    </main>
  );
}


