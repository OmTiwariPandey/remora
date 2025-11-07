const DB_NAME = "remora-secure";
const DB_VERSION = 1;
const STORE = "kv";
const KEY_NAME = "secureidb.key";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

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

export async function secureSet(key: string, value: any): Promise<void> {
  const db = await openDB();
  try {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const enc = new TextEncoder().encode(JSON.stringify(value));
    const ck = await getKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, ck, enc));
    const blob = new Uint8Array(iv.length + ct.length);
    blob.set(iv, 0); blob.set(ct, iv.length);
    const b64 = btoa(String.fromCharCode(...blob));
    await new Promise<void>((res, rej) => {
      const r = store.put(b64, key);
      r.onsuccess = () => res();
      r.onerror = () => rej(r.error);
    });
    tx.commit?.();
  } finally {
    db.close();
  }
}

export async function secureGet<T = any>(key: string): Promise<T | null> {
  const db = await openDB();
  try {
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const b64: string | null = await new Promise((res, rej) => {
      const r = store.get(key);
      r.onsuccess = () => res((r.result as any) ?? null);
      r.onerror = () => rej(r.error);
    });
    if (!b64) return null;
    const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const iv = raw.slice(0, 12);
    const ct = raw.slice(12);
    const ck = await getKey();
    const pt = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, ck, ct));
    return JSON.parse(new TextDecoder().decode(pt));
  } catch {
    return null;
  } finally {
    db.close();
  }
}

export async function secureRemove(key: string): Promise<void> {
  const db = await openDB();
  try {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    await new Promise<void>((res, rej) => {
      const r = store.delete(key);
      r.onsuccess = () => res();
      r.onerror = () => rej(r.error);
    });
    tx.commit?.();
  } finally {
    db.close();
  }
}

export async function secureClear(): Promise<void> {
  const db = await openDB();
  try {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    await new Promise<void>((res, rej) => {
      const r = store.clear();
      r.onsuccess = () => res();
      r.onerror = () => rej(r.error);
    });
    tx.commit?.();
  } finally {
    db.close();
  }
}


