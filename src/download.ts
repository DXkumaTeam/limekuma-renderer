/**
 * Runtime asset downloader.
 *
 * The caller sends asset URLs in the request body; the renderer fetches them
 * into CACHE_ROOT (temp file + rename, in-flight requests for the same URL are
 * shared). A 404 or timeout resolves `null` so the slot degrades to "element
 * skipped" instead of failing the page.
 */

import { createHash } from "node:crypto";
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { cacheRoot } from "./assets";

const inFlight = new Map<string, Promise<string | null>>();

const EXT_BY_TYPE: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
};

export function assetCacheDir(kind: string): string {
  const dir = join(cacheRoot(), kind.toLowerCase());
  mkdirSync(dir, { recursive: true });
  return dir;
}

/**
 * Downloads `url` into `kind`'s cache directory, returning the local path.
 * Resolves `null` on any failure; never throws.
 */
export function ensureAsset(kind: string, url: string): Promise<string | null> {
  let pending = inFlight.get(url);
  if (pending) return pending;

  pending = (async () => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) return null;

      const ext = EXT_BY_TYPE[response.headers.get("content-type")?.split(";")[0] ?? ""] ?? ".png";
      const name = createHash("sha1").update(url).digest("hex") + ext;
      const dir = assetCacheDir(kind);
      const target = join(dir, name);

      const temp = `${target}.${process.pid}.tmp`;
      writeFileSync(temp, Buffer.from(await response.arrayBuffer()));
      renameSync(temp, target);
      return target;
    } catch {
      return null;
    } finally {
      inFlight.delete(url);
    }
  })();

  inFlight.set(url, pending);
  return pending;
}
