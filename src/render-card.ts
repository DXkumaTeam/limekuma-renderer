/**
 * Record-card render pipeline: assets -> Svelte SSR -> Takumi.
 *
 * The card component is compiled once and rendered per request. Animated slots
 * become frame sequences; the document is then sampled at one `timeMs` for a
 * still or across the timeline for an animated file.
 */

import { render } from "svelte/server";

import type { RecordCardData } from "./card-types";
import { renderAnimated, renderHtml } from "./font-face";
import { ImageBag } from "./images";
import type { RenderDocument } from "./render-doc";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export const CARD_WIDTH = 1000;
export const CARD_HEIGHT = 315;

/**
 * Builds the card document. `frameName` seeds the keyframe names, so several
 * cards rendered into one document keep separate timelines. Pages pass their
 * own bag to share images across cards.
 */
export async function buildRecordCard(data: RecordCardData, frameName = "card", bag = new ImageBag()): Promise<RenderDocument> {
  const css: string[] = [];
  const frameMs: number[] = [];
  const durations: number[] = [];
  const ctx = createSlotContext(bag, frameName, css, frameMs, durations);
  const factory = await slotsFor("RecordCard.svelte");
  const slots = (await factory?.(data, ctx)) ?? {};

  const { module, css: scoped, size } = await component<any>("RecordCard.svelte");
  const { width, height } = size?.(data) ?? { width: CARD_WIDTH, height: CARD_HEIGHT };
  const rendered = render(module, { props: { data, slots, css: [...new Set(css)].join("") } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs, durations, width, height };
}

/** Renders one still of the card, `timeMs` into the animation timeline. */
export async function renderRecordCard(data: RecordCardData, timeMs = 0): Promise<Buffer> {
  const doc = await buildRecordCard(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png", timeMs });
}

/** Renders the card as an animated file over one 25-frame cycle. */
export async function renderRecordCardAnimation(data: RecordCardData, format: "gif" | "apng" | "webp" = "apng", fps = 12): Promise<Buffer> {
  const doc = await buildRecordCard(data);
  return renderAnimated(doc.html, doc.images, Math.round((25 / fps) * 1000), {
    width: doc.width,
    height: doc.height,
    format,
    fps,
  });
}
