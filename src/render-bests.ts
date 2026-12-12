/**
 * Bests (rating-object) page pipeline: background/header assets -> per-card
 * documents -> page SSR -> Takumi.
 *
 * The animated background is a single full-page frame sequence shared by both
 * record sections; cards carry their own sequences, so one `timeMs` still drives
 * every timeline at once.
 */

import { render } from "svelte/server";

import type { BestsPageData } from "./page-types";
import { renderAnimated, renderHtml } from "./font-face";
import { framePlan } from "./sampling";
import type { RenderDocument } from "./render-doc";
import { ImageBag } from "./images";
import { buildRecordCard } from "./render-card";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export const PAGE_WIDTH = 1440;
export const PAGE_HEIGHT = 2560;

/** Renders the page document. */
export async function buildBestsPage(data: BestsPageData): Promise<RenderDocument> {
  const css: string[] = [];
  const frameMs: number[] = [];
  const durations: number[] = [];
  const bag = new ImageBag();
  const ctx = createSlotContext(bag, "bests", css, frameMs, durations);
  const factory = await slotsFor("BestsPage.svelte");
  const slots = (await factory?.(data, ctx)) ?? {};

  const everCards: string[] = [];
  for (const [index, record] of data.everRecords.entries()) {
    const card = await buildRecordCard(record, `ever-${index}`, bag);
    everCards.push(card.html);
    frameMs.push(...card.frameMs);
    durations.push(...card.durations);
  }
  const currentCards: string[] = [];
  for (const [index, record] of data.currentRecords.entries()) {
    const card = await buildRecordCard(record, `current-${index}`, bag);
    currentCards.push(card.html);
    frameMs.push(...card.frameMs);
    durations.push(...card.durations);
  }

  const { module, css: scoped, size } = await component<any>("BestsPage.svelte");
  const { width, height } = size?.(data) ?? { width: PAGE_WIDTH, height: PAGE_HEIGHT };
  const rendered = render(module, { props: { data, slots, everCards, currentCards, css: [...new Set(css)].join("") } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs, durations, width, height };
}

/** Renders the page as a still, `timeMs` into the animation timeline. */
export async function renderBestsPage(data: BestsPageData, timeMs = 0): Promise<Buffer> {
  const doc = await buildBestsPage(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png", timeMs });
}

/** Renders the page as an animated GIF over one frame cycle. */
export async function renderBestsPageAnimation(data: BestsPageData, fps = 12): Promise<Buffer> {
  const doc = await buildBestsPage(data);
  return renderAnimated(doc.html, doc.images, framePlan(doc.frameMs, doc.durations)?.durationMs ?? 2075, {
    width: doc.width,
    height: doc.height,
    format: "gif",
    fps,
  });
}
