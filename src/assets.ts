/**
 * Resource resolution with plain directory conventions (no manifest XML).
 *
 * A resource lives at `RESOURCES_ROOT/<Namespace>/<key>.png`, the namespace
 * being the asset directory itself. Downloaded assets go to
 * `CACHE_ROOT/<kind lowercase>/<sha1>.<ext>`.
 *
 * Static files are embedded as data: URIs. Animated resources are never handed
 * to Takumi in their original format: a frame sequence lives under
 * `FRAMES_ROOT/<Namespace>/<key>/` with `manifest.json` and `0000.png`.. frames,
 * produced by scripts/export-frames.ts.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import type { Slot } from "./card-types";
import type { FrameSequence } from "./frames";
import { ensureAsset } from "./download";

/** Static resource directories under RESOURCES_ROOT. */
export type ResourceNamespace =
  | "Achievements"
  | "AchievementsRank"
  | "Bests"
  | "Chart"
  | "ChartType"
  | "Class"
  | "Combo"
  | "ComboRecord"
  | "CommonFrame"
  | "DXRatingRank"
  | "DXScoreRank"
  | "Global"
  | "Grade"
  | "Level"
  | "LevelBase"
  | "LevelPlus"
  | "List"
  | "MaxMask"
  | "PlateList"
  | "PlateListDiff"
  | "Prober"
  | "ProberStatus"
  | "Proportion"
  | "Record"
  | "RecordMax"
  | "RecordsInfo"
  | "Side"
  | "SideIcon"
  | "Sync"
  | "SyncRecord"
  | "Title"
  | "Version";

/** Downloadable assets, cached under their lowercase kind. */
export type CacheKind = "Frame" | "Icon" | "Jacket" | "Plate";

/** Read per call so tests can point at a throwaway tree after import. */
export function resourcesRoot(): string {
  return process.env.RESOURCES_ROOT ?? fileURLToPath(new URL("../../../resources/maimai", import.meta.url));
}

/** Exported frame sequences, kept outside the resource repository. */
export function framesRoot(): string {
  return process.env.FRAMES_ROOT ?? fileURLToPath(new URL("../../../resources/frames", import.meta.url));
}

/** Runtime-downloaded assets (jackets, plates, icons). */
export function cacheRoot(): string {
  return process.env.CACHE_ROOT ?? fileURLToPath(new URL("../../../resources/cache", import.meta.url));
}

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

export function toDataUri(path: string): string {
  const ext = path.slice(path.lastIndexOf(".")).toLowerCase();
  const mime = MIME_BY_EXT[ext];
  if (!mime) throw new Error(`unsupported image extension "${ext}" (${path})`);
  return `data:${mime};base64,${readFileSync(path).toString("base64")}`;
}

/** Absolute path of a static resource, or `null` when the resource is absent. */
export function resolveImagePath(ns: ResourceNamespace, key: string): string | null {
  const path = join(resourcesRoot(), ns, `${key}.png`);
  return existsSync(path) ? path : null;
}

/** Resolves a static image to a data URI, or `null` when absent. */
export function resolveImageDataUri(ns: ResourceNamespace, key: string): string | null {
  const path = resolveImagePath(ns, key);
  return path ? toDataUri(path) : null;
}

/**
 * Resolves an exported frame sequence for a resource, or `null` when the
 * resource has no frame export. Callers fall back to the static image so a
 * missing export degrades to a still card instead of failing the render.
 */
export function resolveFrameSequence(ns: ResourceNamespace, key: string): FrameSequence | null {
  const dir = join(framesRoot(), ns, key);
  const manifestPath = join(dir, "manifest.json");
  if (!existsSync(manifestPath)) return null;

  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { count?: number; frameMs?: number };
  const count = manifest.count;
  const frameMs = manifest.frameMs;
  if (!count || !frameMs) throw new Error(`bad frame manifest at ${manifestPath}`);

  const srcs: string[] = [];
  for (let i = 0; i < count; i++) {
    const frame = join(dir, `${String(i).padStart(4, "0")}.png`);
    if (!existsSync(frame)) throw new Error(`missing frame ${frame}`);
    srcs.push(toDataUri(frame));
  }
  return { srcs, frameMs };
}

/** Natural pixel size from a PNG/JPEG header, without decoding pixels. */
export function imageSize(path: string): { width: number; height: number } {
  const buf = readFileSync(path);
  if (buf.toString("latin1", 1, 4) === "PNG") return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  for (let at = 2; at + 9 < buf.length;) {
    if (buf[at] !== 0xff) break;
    const marker = buf[at + 1];
    const length = buf.readUInt16BE(at + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(at + 5), width: buf.readUInt16BE(at + 7) };
    }
    at += 2 + length;
  }
  return { width: 0, height: 0 };
}

/** A cached download by kind and key, for when no URL is available. */
export function cachedSlot(kind: CacheKind, key: string, scale = 1): Slot | undefined {
  const path = join(cacheRoot(), kind.toLowerCase(), `${key}.png`);
  if (!existsSync(path)) return undefined;
  const { width, height } = imageSize(path);
  return { src: toDataUri(path), width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** A static slot, optionally scaled (the layout's Resized scale). */
export function staticSlot(ns: ResourceNamespace, key: string, scale = 1): Slot | undefined {
  const path = resolveImagePath(ns, key);
  if (!path) return undefined;
  const { width, height } = imageSize(path);
  const src = resolveImageDataUri(ns, key);
  if (!src) return undefined;
  return { src, width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * Downloads an asset URL (see download.ts) and returns a sized slot, or
 * `undefined` when the URL is absent or the download fails.
 */
export async function assetSlot(kind: CacheKind, url: string | undefined, scale = 1): Promise<Slot | undefined> {
  if (!url) return undefined;
  const path = await ensureAsset(kind, url);
  if (!path) return undefined;
  const { width, height } = imageSize(path);
  return { src: toDataUri(path), width: Math.round(width * scale), height: Math.round(height * scale) };
}
