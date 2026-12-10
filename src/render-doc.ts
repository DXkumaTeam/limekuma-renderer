/**
 * Document rendering entry: picks JPEG for stills and GIF for documents that
 * carry frame sequences, using the page's sampling plan (see sampling.ts).
 */

import { renderer } from "./fonts";
import { framePlan } from "./sampling";

export interface RenderDocument {
  html: string;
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
    const body = await instance.render(doc.html, { width, height, format: "jpeg", timeMs });
    return { body, contentType: "image/jpeg", frames: 1, fps: 0 };
  }
  const body = await instance.renderAnimation({
    scenes: [{ node: doc.html, durationMs: plan.durationMs }],
    width,
    height,
    format: "gif",
    fps: plan.fps,
  });
  return { body, contentType: "image/gif", frames: plan.frames, fps: plan.fps };
}
