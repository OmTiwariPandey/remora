import { promises as fs } from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const STORY_PATH = path.join(DATA_DIR, "story.txt");
const INDEX_PATH = path.join(DATA_DIR, "index.json");
const META_PATH = path.join(DATA_DIR, "metadata.json");

export async function saveStory(raw: string) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(STORY_PATH, raw, "utf8");
}

export async function loadStory(): Promise<string> {
  try {
    return await fs.readFile(STORY_PATH, "utf8");
  } catch {
    return "";
  }
}

export async function saveIndex(index: any) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(INDEX_PATH, JSON.stringify(index), "utf8");
}

export async function loadIndex<T>(): Promise<T | null> {
  try {
    const raw = await fs.readFile(INDEX_PATH, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function saveMetadata(meta: any) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(META_PATH, JSON.stringify(meta), "utf8");
}

export async function loadMetadata<T>(): Promise<T | null> {
  try {
    const raw = await fs.readFile(META_PATH, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}


