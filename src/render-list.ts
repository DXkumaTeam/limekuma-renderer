/**
 * Score-list page pipeline: header assets -> per-card documents -> page SSR ->
 * Takumi.
 *
 * Each card keeps its own frame-sequence document (scaled by the page CSS), so
 * the animation timeline of the whole page is shared: one `timeMs` drives every
 * card's masks at once.
 */

import { render } from "svelte/server";

import type { ListPageData } from "./page-types";
import { renderAnimated, renderHtml } from "./font-face";
import { ImageBag } from "./images";
import { framePlan } from "./sampling";
import type { RenderDocument } from "./render-doc";
import { buildRecordCard } from "./render-card";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export const PAGE_WIDTH = 1440;
export const PAGE_HEIGHT = 2560;

/** Renders the page document. */
export async function buildListPage(data: ListPageData): Promise<RenderDocument> {
  const bag = new ImageBag();
  const cards: string[] = [];
  const frameMs: number[] = [];
  const durations: number[] = [];
  const ctx = createSlotContext(bag, "list", [], frameMs, durations);
  const factory = await slotsFor("ListPage.svelte");
  const slots = (await factory?.(data, ctx)) ?? {};
  for (const [index, record] of data.records.entries()) {
    const card = await buildRecordCard(record, `p${data.pageNumber}-${data.startIndex + index}`, bag);
    cards.push(card.html);
    frameMs.push(...card.frameMs);
    durations.push(...card.durations);
  }

  const { module, css: scoped, size } = await component<any>("ListPage.svelte");
  const { width, height } = size?.(data) ?? { width: PAGE_WIDTH, height: PAGE_HEIGHT };
  const rendered = render(module, { props: { data, slots, cards } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs, durations, width, height };
}

/** Renders the page as a still, `timeMs` into the animation timeline. */
export async function renderListPage(data: ListPageData, timeMs = 0): Promise<Buffer> {
  const doc = await buildListPage(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png", timeMs });
}

/** Renders the page as an animated GIF over one frame cycle. */
export async function renderListPageAnimation(data: ListPageData, fps = 12): Promise<Buffer> {
  const doc = await buildListPage(data);
  return renderAnimated(doc.html, doc.images, framePlan(doc.frameMs, doc.durations)?.durationMs ?? 2075, {
    width: doc.width,
    height: doc.height,
    format: "gif",
    fps,
  });
}
