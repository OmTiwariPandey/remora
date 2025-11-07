export type Person = {
  id: string;
  name: string;
  aliases: string[];
  optedOut: boolean;
  embedding: number[]; // simple 16x16 grayscale vector
  thumbnailDataUrl?: string;
  createdAt: string;
};

function loadAll(): Person[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem("people") || "[]"); } catch { return []; }
}

function saveAll(people: Person[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("people", JSON.stringify(people));
}

export function listPeople(): Person[] { return loadAll(); }

export function addPerson(p: Omit<Person, "id" | "createdAt">): Person {
  const person: Person = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...p };
  const arr = loadAll();
  arr.push(person);
  saveAll(arr);
  return person;
}

export function updatePerson(id: string, updates: Partial<Person>) {
  const arr = loadAll();
  const i = arr.findIndex((x) => x.id === id);
  if (i >= 0) { arr[i] = { ...arr[i], ...updates, id: arr[i].id, createdAt: arr[i].createdAt }; saveAll(arr); }
}

export function removePerson(id: string) {
  const arr = loadAll().filter((x) => x.id !== id);
  saveAll(arr);
}

export function computeEmbeddingFromImageData(img: ImageData, grid = 16): number[] {
  const w = img.width, h = img.height;
  const gw = grid, gh = grid;
  const out: number[] = new Array(gw * gh).fill(0);
  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      const x0 = Math.floor((gx / gw) * w);
      const x1 = Math.floor(((gx + 1) / gw) * w);
      const y0 = Math.floor((gy / gh) * h);
      const y1 = Math.floor(((gy + 1) / gh) * h);
      let sum = 0, cnt = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = (y * w + x) * 4;
          const r = img.data[idx], g = img.data[idx + 1], b = img.data[idx + 2];
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          sum += gray; cnt++;
        }
      }
      out[gy * gw + gx] = cnt ? sum / cnt / 255 : 0;
    }
  }
  // L2 normalize
  const norm = Math.sqrt(out.reduce((a, v) => a + v * v, 0)) || 1;
  return out.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < n; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}


