/**
 * Slot assembly handed to a template's `<Component>.slots.ts` factory.
 *
 * Templates own how request data maps to assets; this context is the only
 * door to the resource tree, the download cache and frame sequences, and
 * collects a sequence's CSS and timeline metadata for the document.
 */

import { assetSlot, cachedSlot, resolveFrameSequence, resolveImageSrc, staticSlot } from "./assets";
import type { CacheKind, ResourceNamespace } from "./assets";
import type { Slot } from "./card-types";
import { buildFrameSequence } from "./frames";
import type { ImageBag } from "./images";

export interface SlotContext {
  /** A file under RESOURCES_ROOT, optionally scaled. */
  static(namespace: ResourceNamespace, key: string, scale?: number): Slot | undefined;
  /** A previously cached download by kind and key. */
  cached(kind: CacheKind, key: string, scale?: number): Slot | undefined;
  /** Downloads an asset URL; resolves `undefined` when it is absent or invalid. */
  asset(kind: CacheKind, url: string | undefined, scale?: number): Promise<Slot | undefined>;
  /** The `res://` key of an image, for slots that carry a plain string. */
  imageSrc(namespace: ResourceNamespace, key: string): string | undefined;
  /** A frame sequence under FRAMES_ROOT, registering its CSS and timing. */
  sequence(namespace: ResourceNamespace, key: string, name: string, blend?: "screen"): Slot | undefined;
}

/** A template's slot factory; may be async. */
export type SlotsFactory<TData, TSlots> = (data: TData, ctx: SlotContext) => TSlots | Promise<TSlots>;

export function createSlotContext(bag: ImageBag, frameName: string, css: string[], frameMs: number[], durations: number[]): SlotContext {
  return {
    static: (namespace, key, scale) => staticSlot(bag, namespace, key, scale),
    cached: (kind, key, scale) => cachedSlot(bag, kind, key, scale),
    asset: (kind, url, scale) => assetSlot(bag, kind, url, scale),
    imageSrc: (namespace, key) => resolveImageSrc(bag, namespace, key) ?? undefined,
    sequence(namespace, key, name, blend) {
      const sequence = resolveFrameSequence(bag, namespace, key);
      if (!sequence) return undefined;
      const fallback = staticSlot(bag, namespace, key);
      const built = buildFrameSequence(sequence, `${frameName}-${name}`, blend);
      css.push(built.css);
      frameMs.push(sequence.frameMs);
      durations.push(built.durationMs);
      return { html: built.html, width: fallback?.width, height: fallback?.height };
    },
  };
}
