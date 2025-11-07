import { secureGet, secureSet } from '../lib/secureidb';

export type Box = { x: number; y: number; width: number; height: number };
export type DetectedObject = { label: string; score: number; box: Box };
export type PersonTag = { name: string; relationship?: string | null; box?: Box | null };

export type Capture = {
  id: string;
  createdAt: string; // ISO
  dataUrl: string;
  objects: DetectedObject[];
  people: PersonTag[];
  notes?: string | null;
};

const KEY = 'captures.v1';

export async function listCaptures(): Promise<Capture[]> {
  try {
    const raw = await secureGet<string>(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Capture[];
  } catch {
    return [];
  }
}

async function saveAll(caps: Capture[]) {
  await secureSet(KEY, JSON.stringify(caps));
}

export async function addCapture(input: Omit<Capture, 'id' | 'createdAt'>): Promise<Capture> {
  const cap: Capture = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...input };
  const all = await listCaptures();
  all.unshift(cap);
  await saveAll(all);
  return cap;
}

export async function updateCapture(id: string, updates: Partial<Capture>) {
  const all = await listCaptures();
  const i = all.findIndex((c) => c.id === id);
  if (i >= 0) {
    all[i] = { ...all[i], ...updates, id: all[i].id, createdAt: all[i].createdAt };
    await saveAll(all);
  }
}

export async function removeCapture(id: string) {
  const all = await listCaptures();
  await saveAll(all.filter((c) => c.id !== id));
}


