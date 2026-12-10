/**
 * Document rendering entry: picks JPEG for stills and an animation format for
 * documents that carry frame sequences, using the page's sampling plan (see
 * sampling.ts).
 *
 * Animated output is GIF by default. A caller that accepts `image/webp` gets
 * lossy WebP instead: it is roughly twice as fast to encode and a third
 * smaller. Large pages are sampled at most at 8 fps to bound encode time.
 */

import type { ImageSource } from "@takumi-rs/core";

import { renderer } from "./fonts";
import { framePlan } from "./sampling";

/** Animated pages above this pixel area are capped at 8 fps. */
const LARGE_PAGE_PX = 1_500_000;
const LARGE_PAGE_FPS = 8;
/** Lossy WebP quality for negotiated animation output. */
const WEBP_QUALITY = 80;

export interface RenderDocument {
  html: string;
  /** Files referenced by `res://` srcs in the HTML. */
  images: ImageSource[];
  /** Frame durations of every sequence in the document, in ms. */
  frameMs: number[];
  /** Total duration of every sequence's cycle, in ms. */
  durations: number[];
}

export interface Rendered {
  body: Buffer;
  contentType: "image/jpeg" | "image/gif" | "image/webp";
  frames: number;
  fps: number;
}

export async function renderDocument(doc: RenderDocument, width: number, height: number, timeMs = 0, accept = ""): Promise<Rendered> {
  const instance = await renderer();
  const plan = framePlan(doc.frameMs, doc.durations);
  if (!plan) {
    const body = await instance.render(doc.html, { width, height, format: "jpeg", timeMs, images: doc.images });
    return { body, contentType: "image/jpeg", frames: 1, fps: 0 };
  }

  const webp = accept.includes("image/webp");
  const fps = width * height > LARGE_PAGE_PX ? Math.min(plan.fps, LARGE_PAGE_FPS) : plan.fps;
  const frames = Math.round((plan.durationMs * fps) / 1000);
  const body = await instance.renderAnimation({
    scenes: [{ node: doc.html, durationMs: plan.durationMs }],
    width,
    height,
    format: webp ? "webp" : "gif",
    fps,
    images: doc.images,
    ...(webp ? { quality: WEBP_QUALITY } : {}),
  });
  return { body, contentType: webp ? "image/webp" : "image/gif", frames, fps };
}
