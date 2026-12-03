import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve("src/lib");
const raw = fs.readFileSync(path.join(root, "lyrics-data.ts"), "utf8");
const start = raw.indexOf("export const SONGS");
if (start < 0) throw new Error("SONGS not found");
const assign = raw.indexOf("= [", start);
if (assign < 0) throw new Error("SONGS array assign not found");
const arrStart = assign + 2;
let depth = 0;
let end = -1;
for (let i = arrStart; i < raw.length; i++) {
  const ch = raw[i];
  if (ch === "[") depth++;
  else if (ch === "]") {
    depth--;
    if (depth === 0) {
      end = i;
      break;
    }
  }
}
if (end < 0) throw new Error("SONGS array end not found");
const arraySrc = raw.slice(arrStart, end + 1);
const modPath = path.join(root, "_songs_eval.mjs");
fs.writeFileSync(modPath, `export const SONGS = ${arraySrc};\n`);
const { SONGS } = await import(`${pathToFileURL(modPath).href}?t=${Date.now()}`);
fs.unlinkSync(modPath);

const outDir = path.join(root, "lyrics-songs");
fs.mkdirSync(outDir, { recursive: true });
for (const file of fs.readdirSync(outDir)) {
  if (file.endsWith(".ts")) fs.unlinkSync(path.join(outDir, file));
}

function dump(value, indent = 0) {
  const pad = "  ".repeat(indent);
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    const items = value.map((v) => `${pad}  ${dump(v, indent + 1)}`);
    return `[\n${items.join(",\n")}\n${pad}]`;
  }
  if (typeof value === "object") {
    const keys = Object.keys(value);
    if (keys.length === 0) return "{}";
    const items = keys.map((k) => `${pad}  ${k}: ${dump(value[k], indent + 1)}`);
    return `{\n${items.join(",\n")}\n${pad}}`;
  }
  throw new Error(`unsupported ${typeof value}`);
}

function fileSlug(slug) {
  return slug.replace(/[^\w\u4e00-\u9fff-]+/g, "_");
}

const catalog = [];
for (const song of SONGS) {
  const fileName = `${fileSlug(song.slug)}.ts`;
  const body = `export const lines = ${dump(song.lines)} as const;\n`;
  fs.writeFileSync(path.join(outDir, fileName), body, "utf8");
  catalog.push({
    slug: song.slug,
    title: song.title,
    act: song.act,
    num: song.num,
    artists: song.artists,
    file: fileName,
  });
}

const catalogTs = `export type SongIndex = {
  slug: string;
  title: string;
  act: string;
  num: string;
  artists: string;
  file: string;
};

export type SongMeta = Omit<SongIndex, "file"> & { lines: string[] };

export const SONG_INDEX: SongIndex[] = ${dump(catalog)};

const loaders: Record<string, () => Promise<{ lines: readonly string[] }>> = {
${catalog
  .map(
    (c) =>
      `  ${JSON.stringify(c.slug)}: () => import("./lyrics-songs/${c.file.replace(/\.ts$/, "")}"),`,
  )
  .join("\n")}
};

export function getSongIndex(slug: string): SongIndex | null {
  const decoded = decodeURIComponent(slug);
  return SONG_INDEX.find((s) => s.slug === decoded || s.title === decoded) ?? null;
}

export async function loadSong(slug: string): Promise<SongMeta | null> {
  const meta = getSongIndex(slug);
  if (!meta) return null;
  const mod = await loaders[meta.slug]();
  return {
    slug: meta.slug,
    title: meta.title,
    act: meta.act,
    num: meta.num,
    artists: meta.artists,
    lines: [...mod.lines],
  };
}

export function getAdjacentSongs(slug: string): {
  prev: SongIndex | null;
  next: SongIndex | null;
} {
  const meta = getSongIndex(slug);
  if (!meta) return { prev: null, next: null };
  const index = SONG_INDEX.findIndex((s) => s.slug === meta.slug);
  return {
    prev: index > 0 ? SONG_INDEX[index - 1] : null,
    next: index >= 0 && index < SONG_INDEX.length - 1 ? SONG_INDEX[index + 1] : null,
  };
}
`;

fs.writeFileSync(path.join(root, "lyrics-catalog.ts"), catalogTs, "utf8");
console.log(`catalog entries ${catalog.length}`);
