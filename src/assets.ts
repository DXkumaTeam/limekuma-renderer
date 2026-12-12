/**
 * Resource resolution with plain directory conventions (no manifest XML).
 *
 * A resource lives at `RESOURCES_ROOT/<Namespace>/<key>.png`, the namespace
 * being the asset directory itself. Downloaded assets go to
 * `CACHE_ROOT/<kind lowercase>/<sha1>.<ext>`.
 *
 * Animated resources are never handed to Takumi in their original format: a
 * frame sequence lives under `FRAMES_ROOT/<Namespace>/<key>/` with
 * `manifest.json` and `0000.png`.. frames, produced by
 * scripts/export-frames.ts. Slots reference files through an {@link ImageBag};
 * the raw bytes reach Takumi through its `images` option.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import type { Slot } from "./card-types";
import type { FrameSequence } from "./frames";
import { ensureAsset } from "./download";
import type { ImageBag } from "./images";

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
  return process.env.RESOURCES_ROOT ?? fileURLToPath(new URL("../../resources/maimai", import.meta.url));
}

/** Exported frame sequences, kept outside the resource repository. */
export function framesRoot(): string {
  return process.env.FRAMES_ROOT ?? fileURLToPath(new URL("../../resources/frames", import.meta.url));
}

/** Runtime-downloaded assets (jackets, plates, icons). */
export function cacheRoot(): string {
  return process.env.CACHE_ROOT ?? fileURLToPath(new URL("../../resources/cache", import.meta.url));
}

/** Absolute path of a static resource, or `null` when the resource is absent. */
export function resolveImagePath(ns: ResourceNamespace, key: string): string | null {
  const path = join(resourcesRoot(), ns, `${key}.png`);
  return existsSync(path) ? path : null;
}

/** Registers a static image on the bag, or `null` when it is absent. */
export function resolveImageSrc(bag: ImageBag, ns: ResourceNamespace, key: string): string | null {
  const path = resolveImagePath(ns, key);
  return path ? bag.add(path) : null;
}

/**
 * Resolves an exported frame sequence for a resource, or `null` when the
 * resource has no frame export. Callers fall back to the static image so a
 * missing export degrades to a still card instead of failing the render.
 */
export function resolveFrameSequence(bag: ImageBag, ns: ResourceNamespace, key: string): FrameSequence | null {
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
    srcs.push(bag.add(frame));
  }
  return { srcs, frameMs };
}

/** Natural pixel size from a PNG/JPEG header, without decoding pixels. */
export function imageSize(buf: Uint8Array): { width: number; height: number } {
  if (String.fromCharCode(...buf.subarray(1, 4)) === "PNG") {
    const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  for (let at = 2; at + 9 < buf.length;) {
    if (buf[at] !== 0xff) break;
    const marker = buf[at + 1];
    const length = (buf[at + 2] << 8) | buf[at + 3];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: (buf[at + 5] << 8) | buf[at + 6], width: (buf[at + 7] << 8) | buf[at + 8] };
    }
    at += 2 + length;
  }
  return { width: 0, height: 0 };
}

/** Sizes a registered file into a slot. */
function slotOf(bag: ImageBag, path: string, scale: number): Slot {
  const src = bag.add(path);
  const { width, height } = imageSize(bag.data(src)!);
  return { src, width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** A cached download by kind and key, for when no URL is available. */
export function cachedSlot(bag: ImageBag, kind: CacheKind, key: string, scale = 1): Slot | undefined {
  const path = join(cacheRoot(), kind.toLowerCase(), `${key}.png`);
  return existsSync(path) ? slotOf(bag, path, scale) : undefined;
}

/** A static slot, optionally scaled (the layout's Resized scale). */
export function staticSlot(bag: ImageBag, ns: ResourceNamespace, key: string, scale = 1): Slot | undefined {
  const path = resolveImagePath(ns, key);
  return path ? slotOf(bag, path, scale) : undefined;
}

/**
 * Downloads an asset URL (see download.ts) and returns a sized slot, or
 * `undefined` when the URL is absent or the download fails.
 */
export async function assetSlot(bag: ImageBag, kind: CacheKind, url: string | undefined, scale = 1): Promise<Slot | undefined> {
  if (!url) return undefined;
  const path = await ensureAsset(kind, url);
  if (!path) return undefined;
  try {
    // Validate before registering: a bad body would otherwise fail the whole render.
    const { width, height } = imageSize(readFileSync(path));
    if (!width || !height) throw new Error("unreadable image");
    return slotOf(bag, path, scale);
  } catch {
    return undefined;
  }
}
