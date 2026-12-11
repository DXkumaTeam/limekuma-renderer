/**
 * Document rendering entry: picks JPEG for stills and GIF for documents that
 * carry frame sequences, using the page's sampling plan (see sampling.ts).
 *
 * Large pages are sampled at most at 8 fps to bound GIF encode time.
 */

import type { ImageSource } from "@takumi-rs/core";

import { renderer } from "./fonts";
import { framePlan } from "./sampling";

/** Animated pages above this pixel area are capped at 8 fps. */
const LARGE_PAGE_PX = 1_500_000;
const LARGE_PAGE_FPS = 8;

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
  contentType: "image/jpeg" | "image/gif";
  frames: number;
  fps: number;
}

export async function renderDocument(doc: RenderDocument, width: number, height: number, timeMs = 0): Promise<Rendered> {
  const instance = await renderer();
  const plan = framePlan(doc.frameMs, doc.durations);
  if (!plan) {
    const body = await instance.render(doc.html, { width, height, format: "jpeg", timeMs, images: doc.images });
    return { body, contentType: "image/jpeg", frames: 1, fps: 0 };
  }

  const fps = width * height > LARGE_PAGE_PX ? Math.min(plan.fps, LARGE_PAGE_FPS) : plan.fps;
  const frames = Math.round((plan.durationMs * fps) / 1000);
  const body = await instance.renderAnimation({
    scenes: [{ node: doc.html, durationMs: plan.durationMs }],
    width,
    height,
    format: "gif",
    fps,
    images: doc.images,
  });
  return { body, contentType: "image/gif", frames, fps };
}
