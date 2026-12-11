/**
 * Document rendering entry: picks JPEG for stills and GIF for documents that
 * carry frame sequences, using the page's sampling plan (see sampling.ts).
 *
 * Large pages are sampled at most at 8 fps to bound GIF encode time.
 */

import type { ImageSource } from "@takumi-rs/core";

import { renderAnimated, renderHtml } from "./font-face";
import { framePlan } from "./sampling";

/** Animated pages above this pixel area are capped at 8 fps. */
const LARGE_PAGE_PX = 1_500_000;
const LARGE_PAGE_FPS = 8;

export interface RenderDocument {
  html: string;
  /** Canvas width in pixels, as the template declares it. */
  width: number;
  /** Canvas height in pixels, as the template declares it. */
  height: number;
  /** Files referenced by `res://` srcs in the HTML. */
  images: ImageSource[];
  /** Frame durations of every sequence in the document, in ms. */
  frameMs: number[];
  /** Total duration of every sequence's cycle, in ms. */
  durations: number[];
}

export interface Rendered {
  body: Buffer;
  contentType: "image/jpeg" | "image/gif";
  frames: number;
  fps: number;
}

export async function renderDocument(doc: RenderDocument, timeMs = 0): Promise<Rendered> {
  const plan = framePlan(doc.frameMs, doc.durations);
  if (!plan) {
    const body = await renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "jpeg", timeMs });
    return { body, contentType: "image/jpeg", frames: 1, fps: 0 };
  }

  const fps = doc.width * doc.height > LARGE_PAGE_PX ? Math.min(plan.fps, LARGE_PAGE_FPS) : plan.fps;
  const frames = Math.round((plan.durationMs * fps) / 1000);
  const body = await renderAnimated(doc.html, doc.images, plan.durationMs, {
    width: doc.width,
    height: doc.height,
    format: "gif",
    fps,
  });
  return { body, contentType: "image/gif", frames, fps };
}
