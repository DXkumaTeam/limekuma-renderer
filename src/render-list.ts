/**
 * Score-list page pipeline: header assets -> per-card documents -> page SSR ->
 * Takumi.
 *
 * Each card keeps its own frame-sequence document (scaled by the page CSS), so
 * the animation timeline of the whole page is shared: one `timeMs` drives every
 * card's masks at once.
 */

import { render } from "svelte/server";

import { assetSlot, cachedSlot, staticSlot } from "./assets";
import type { ListPageData, PageSlots } from "./page-types";
import { renderer } from "./fonts";
import { framePlan } from "./sampling";
import type { RenderDocument } from "./render-doc";
import { buildRecordCard } from "./render-card";
import { component } from "./ssr";

export const PAGE_WIDTH = 1440;
export const PAGE_HEIGHT = 2560;

/** Renders the page document. */
export async function buildListPage(data: ListPageData): Promise<RenderDocument> {
  const level = data.tags.includes("level");
  const slots: PageSlots = {
    background: staticSlot("List", "background"),
    frame: staticSlot("CommonFrame", level ? "list" : "common", 0.95),
    level: level ? staticSlot("Level", data.condition, 0.9) : undefined,
    plate: (await assetSlot("Plate", data.user.plateUrl, 0.95)) ?? cachedSlot("Plate", String(data.user.plateId), 0.95),
    icon: (await assetSlot("Icon", data.user.iconUrl, 0.74)) ?? cachedSlot("Icon", String(data.user.iconId), 0.74),
    namebase: staticSlot("Global", "namebase"),
    ratingRank: staticSlot("DXRatingRank", data.user.ratingRank, 0.95),
    titleBackdrop: staticSlot("Title", data.user.titleColor, 0.95),
    classRank: staticSlot("Class", data.user.classRank, 0.77),
    gradeRank: staticSlot("Grade", data.user.gradeRank, 0.214),
    proberStatus: staticSlot("ProberStatus", data.user.mayMasked ? "warning" : "on"),
    proberIcon: staticSlot("Prober", data.user.prober),
    frameOutline: staticSlot("Global", "frame_outline", 0.745),
    descBase: data.user.mayMasked ? staticSlot("Global", "descbase") : undefined,
  };

  const cards: string[] = [];
  const frameMs: number[] = [];
  const durations: number[] = [];
  for (const [index, record] of data.records.entries()) {
    const card = await buildRecordCard(record, `p${data.pageNumber}-${data.startIndex + index}`);
    cards.push(card.html);
    frameMs.push(...card.frameMs);
    durations.push(...card.durations);
  }

  const { module, css: scoped } = await component<any>("ListPage.svelte");
  const rendered = render(module, { props: { data, slots, cards } });
  return { html: `<style>${scoped}</style>${rendered.body}`, frameMs, durations };
}

/** Renders the page as a still, `timeMs` into the animation timeline. */
export async function renderListPage(data: ListPageData, timeMs = 0): Promise<Buffer> {
  const { html } = await buildListPage(data);
  return (await renderer()).render(html, { width: PAGE_WIDTH, height: PAGE_HEIGHT, format: "png", timeMs });
}

/** Renders the page as an animated GIF over one frame cycle. */
export async function renderListPageAnimation(data: ListPageData, fps = 12): Promise<Buffer> {
  const doc = await buildListPage(data);
  return (await renderer()).renderAnimation({
    scenes: [{ node: doc.html, durationMs: framePlan(doc.frameMs, doc.durations)?.durationMs ?? 2075 }],
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    format: "gif",
    fps,
  });
}
