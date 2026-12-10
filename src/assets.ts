/**
 * Resource resolution, driven by the resource tree's own Resources.xml.
 *
 * Namespaces, path rules and font families are read from that file rather than
 * duplicated here, so a resource update does not need a code change.
 *
 * Static files are embedded as data: URIs. Animated resources are never handed
 * to Takumi in their original format: a frame sequence lives under FRAMES_ROOT
 * as `<Namespace>/<key>.frames/` with a manifest and `0000.png`.. frames,
 * produced by scripts/export-frames.ts.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import type { Slot } from "./card-types";
import type { FrameSequence } from "./frames";
import { ensureAsset } from "./download";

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

interface ResourceRule {
  /** Path template as written in Resources.xml, e.g. `./Resources/MaxMask/` + `{key}.png`. */
  dir: string;
  rule: string;
}

let rules: Map<string, ResourceRule> | null = null;

/** Parses Resources.xml once. Rules are `{key}`-templated. */
function resourceRules(): Map<string, ResourceRule> {
  if (rules) return rules;
  const path = join(resourcesRoot(), "Resources.xml");
  if (!existsSync(path)) throw new Error(`Resources.xml not found at ${path}`);

  rules = new Map();
  for (const match of readFileSync(path, "utf8").matchAll(/<Path\s+namespace="([^"]+)"\s+rule="([^"]+)">([^<]+)<\/Path>/g)) {
    rules.set(match[1], { rule: match[2], dir: match[3].trim() });
  }
  return rules;
}

/** Maps a Resources.xml directory template onto disk. */
function resolveDir(dir: string): string {
  if (dir.startsWith("./Cache/")) return join(cacheRoot(), dir.slice("./Cache/".length));
  if (dir.startsWith("./Resources/")) return join(resourcesRoot(), dir.slice("./Resources/".length));
  return join(resourcesRoot(), dir);
}

export function toDataUri(path: string): string {
  const ext = path.slice(path.lastIndexOf(".")).toLowerCase();
  const mime = MIME_BY_EXT[ext];
  if (!mime) throw new Error(`unsupported image extension "${ext}" (${path})`);
  return `data:${mime};base64,${readFileSync(path).toString("base64")}`;
}

/** Absolute path of a static resource, or `null` when the resource is absent. */
export function resolveImagePath(ns: string, key: string): string | null {
  const rule = resourceRules().get(ns);
  if (!rule) throw new Error(`unknown image namespace "${ns}"`);
  const path = join(resolveDir(rule.dir), rule.rule.replace("{key}", key));
  return existsSync(path) ? path : null;
}

/** Resolves a static image to a data URI, or `null` when absent. */
export function resolveImageDataUri(ns: string, key: string): string | null {
  const path = resolveImagePath(ns, key);
  return path ? toDataUri(path) : null;
}

/**
 * Resolves an exported frame sequence for a resource, or `null` when the
 * resource has no `.frames` export. Callers fall back to the static image so a
 * missing export degrades to a still card instead of failing the render.
 */
export function resolveFrameSequence(ns: string, key: string): FrameSequence | null {
  const dir = join(framesRoot(), ns, `${key}.frames`);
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

/**
 * Font families declared in Resources.xml.
 */
export function fontNamespaces(): string[] {
  const xml = readFileSync(join(resourcesRoot(), "Resources.xml"), "utf8");
  return [...xml.matchAll(/<FontFamily\s+namespace="([^"]+)">/g)].map((match) => match[1]);
}

/**
 * Font files for a family namespace, primary first then fallbacks, as listed in
 * Resources.xml. Missing files are dropped so a partial resource tree still
 * renders with its compact variant.
 */
export function resolveFontFiles(ns: string): string[] {
  const path = join(resourcesRoot(), "Resources.xml");
  const xml = readFileSync(path, "utf8");
  const block = new RegExp(`<FontFamily\\s+namespace="${ns}">([\\s\\S]*?)</FontFamily>`).exec(xml);
  if (!block) throw new Error(`unknown font namespace "${ns}"`);

  return [...block[1].matchAll(/<Font>([^<]+)<\/Font>/g)]
    .map((match) => join(resourcesRoot(), match[1].trim().replace(/^\.\/Resources\//, "")))
    .filter((file) => existsSync(file));
}

/** Natural pixel size from a PNG/JPEG header, without decoding pixels. */
export function imageSize(path: string): { width: number; height: number } {
  const buf = readFileSync(path);
  if (buf.toString("latin1", 1, 4) === "PNG") return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  for (let at = 2; at + 9 < buf.length; ) {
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

/** A static slot, optionally scaled (the layout's Resized scale). */
export function staticSlot(ns: string, key: string, scale = 1): Slot | undefined {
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
export async function assetSlot(kind: string, url: string | undefined, scale = 1): Promise<Slot | undefined> {
  if (!url) return undefined;
  const path = await ensureAsset(kind, url);
  if (!path) return undefined;
  const { width, height } = imageSize(path);
  return { src: toDataUri(path), width: Math.round(width * scale), height: Math.round(height * scale) };
}
