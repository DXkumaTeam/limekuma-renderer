/**
 * Per-document image collection and a process-wide byte cache.
 *
 * Images are referenced from HTML by a stable `res://` key instead of a
 * base64 data URI, and the raw bytes are handed to Takumi through its `images`
 * option. That keeps page HTML small (an animated 1440x2560 background alone is
 * ~55 MB of base64) and lets Takumi cache decodes by key across renders.
 *
 * File bytes are cached and revalidated by size + mtime on every access, so a
 * rolling resource sync is picked up without a restart.
 */

import { readFileSync, statSync } from "node:fs";

import type { ImageSource } from "@takumi-rs/core";

interface CacheEntry {
  mtimeMs: number;
  size: number;
  data: Uint8Array;
}

const MAX_CACHE_BYTES = 256 * 1024 * 1024;
const cache = new Map<string, CacheEntry>();
let cachedBytes = 0;

function evict(needed: number): void {
  for (const [path, entry] of cache) {
    if (cachedBytes + needed <= MAX_CACHE_BYTES) break;
    cache.delete(path);
    cachedBytes -= entry.size;
  }
}

/** Reads a file through the cache, re-reading when its stat changed. */
function bytesFor(path: string): Uint8Array {
  const stat = statSync(path);
  const hit = cache.get(path);
  if (hit && hit.mtimeMs === stat.mtimeMs && hit.size === stat.size) return hit.data;
  if (hit) {
    cache.delete(path);
    cachedBytes -= hit.size;
  }
  const data = readFileSync(path);
  evict(data.byteLength);
  cache.set(path, { mtimeMs: stat.mtimeMs, size: stat.size, data });
  cachedBytes += data.byteLength;
  return data;
}

/** The images one document references, keyed by their `src`. */
export class ImageBag {
  private readonly images = new Map<string, Uint8Array>();

  /** Registers a file and returns the `src` key to put in the HTML. */
  add(path: string): string {
    const src = `res://${path.replaceAll("\\", "/")}`;
    if (!this.images.has(src)) this.images.set(src, bytesFor(path));
    return src;
  }

  /** Raw bytes of a registered key, for sizing without another disk read. */
  data(src: string): Uint8Array | undefined {
    return this.images.get(src);
  }

  list(): ImageSource[] {
    return [...this.images].map(([src, data]) => ({ src, data }));
  }
}
