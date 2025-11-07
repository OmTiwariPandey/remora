const KEY_NAME = "audit.key";
const LOGS_NAME = "audit.logs";

async function getKey(): Promise<CryptoKey> {
  const existing = localStorage.getItem(KEY_NAME);
  if (existing) {
    const raw = Uint8Array.from(atob(existing), (c) => c.charCodeAt(0));
    return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  }
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const key = await crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  localStorage.setItem(KEY_NAME, btoa(String.fromCharCode(...raw)));
  return key;
}

function readLogs(): string[] {
  try { return JSON.parse(localStorage.getItem(LOGS_NAME) || "[]"); } catch { return []; }
}
function writeLogs(entries: string[]) {
  localStorage.setItem(LOGS_NAME, JSON.stringify(entries));
}

export async function logEvent(type: string, payload: any) {
  try {
    const key = await getKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = new TextEncoder().encode(JSON.stringify({ t: Date.now(), type, payload }));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data));
    const blob = new Uint8Array(iv.length + ct.length);
    blob.set(iv, 0); blob.set(ct, iv.length);
    const b64 = btoa(String.fromCharCode(...blob));
    const all = readLogs();
    all.unshift(b64);
    writeLogs(all.slice(0, 1000));
  } catch {}
}

export async function listEvents(): Promise<Array<{ time: number; type: string; payload: any }>> {
  const key = await getKey();
  const out: Array<{ time: number; type: string; payload: any }> = [];
  for (const b64 of readLogs()) {
    try {
      const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const iv = raw.slice(0, 12);
      const ct = raw.slice(12);
      const pt = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct));
      const obj = JSON.parse(new TextDecoder().decode(pt));
      out.push({ time: obj.t, type: obj.type, payload: obj.payload });
    } catch {}
  }
  return out;
}

export function clearEvents() { writeLogs([]); }


