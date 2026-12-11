/**
 * Bests (rating-object) page pipeline: background/header assets -> per-card
 * documents -> page SSR -> Takumi.
 *
 * The animated background is a single full-page frame sequence shared by both
 * record sections; cards carry their own sequences, so one `timeMs` still drives
 * every timeline at once.
 */

import { render } from "svelte/server";

import { assetSlot, cachedSlot, resolveFrameSequence, staticSlot } from "./assets";
import type { BestsPageData, BestsSlots } from "./page-types";
import { renderAnimated, renderHtml } from "./font-face";
import { framePlan } from "./sampling";
import type { RenderDocument } from "./render-doc";
import { buildFrameSequence } from "./frames";
import { ImageBag } from "./images";
import { buildRecordCard } from "./render-card";
import { component } from "./ssr";

export const PAGE_WIDTH = 1440;
export const PAGE_HEIGHT = 2560;

/** Renders the page document. */
export async function buildBestsPage(data: BestsPageData): Promise<RenderDocument> {
  const anime = data.tags.includes("anime");
  const common = data.tags.includes("common");
  const coopHeader = data.tags.includes("coop");
  const second = coopHeader ? data.player2 : undefined;
  const mismatch = common && !data.user.mayMasked && data.user.dxRating !== data.everRating + data.currentRating;
  const css: string[] = [];
  const bag = new ImageBag();
  const slots: BestsSlots = {
    background: undefined,
    frame: (await assetSlot(bag, "Frame", data.user.frameUrl, 0.95)) ?? cachedSlot(bag, "Frame", String(data.user.frameId), 0.95),
    plate: (await assetSlot(bag, "Plate", data.user.plateUrl, 0.95)) ?? cachedSlot(bag, "Plate", String(data.user.plateId), 0.95),
    icon: (await assetSlot(bag, "Icon", data.user.iconUrl, 0.74)) ?? cachedSlot(bag, "Icon", String(data.user.iconId), 0.74),
    namebase: staticSlot(bag, "Global", "namebase"),
    ratingRank: staticSlot(bag, "DXRatingRank", data.user.ratingRank, 0.95),
    titleBackdrop: staticSlot(bag, "Title", data.user.titleColor, 0.95),
    classRank: staticSlot(bag, "Class", data.user.classRank, 0.77),
    gradeRank: staticSlot(bag, "Grade", data.user.gradeRank, 0.214),
    plate2: second
      ? ((await assetSlot(bag, "Plate", second.plateUrl, 0.95)) ?? cachedSlot(bag, "Plate", String(second.plateId), 0.95))
      : undefined,
    ratingRank2: second ? staticSlot(bag, "DXRatingRank", second.ratingRank, 0.95) : undefined,
    titleBackdrop2: second ? staticSlot(bag, "Title", second.titleColor, 0.95) : undefined,
    classRank2: second ? staticSlot(bag, "Class", second.classRank, 0.77) : undefined,
    gradeRank2: second ? staticSlot(bag, "Grade", second.gradeRank, 0.214) : undefined,
    sideIcon0: second ? staticSlot(bag, "SideIcon", "0", 0.74) : undefined,
    sideIcon1: second ? staticSlot(bag, "SideIcon", "1", 0.74) : undefined,
    proberStatus2: second ? staticSlot(bag, "ProberStatus", "on") : undefined,
    proberIcon2: second ? staticSlot(bag, "Prober", second.prober) : undefined,
    proberStatus: staticSlot(bag, "ProberStatus", common && data.user.mayMasked ? "warning" : mismatch ? "off" : "on"),
    proberIcon: staticSlot(bag, "Prober", data.user.prober),
    frameOutline: staticSlot(bag, "Global", "frame_outline", 0.745),
    descBase: common && (data.user.mayMasked || mismatch) ? staticSlot(bag, "Global", "descbase") : undefined,
    ratingBase: undefined,
    levelSuggestion: undefined,
  };

  if (data.tags.includes("level_seg")) slots.levelSuggestion = staticSlot(bag, "Global", "level_suggestion");
  if (anime) slots.ratingBase = staticSlot(bag, "Global", "ratingbase");

  // Background: exported sequence when the `anime` tag is set, static otherwise.
  const sequence = anime ? resolveFrameSequence(bag, "Bests", "animation") : null;
  if (sequence) {
    const built = buildFrameSequence(sequence, "bests-bg");
    css.push(built.css);
    slots.background = { html: built.html, width: PAGE_WIDTH, height: PAGE_HEIGHT };
  } else {
    slots.background = staticSlot(bag, "Bests", anime ? "animation" : "static");
  }

  const frameMs: number[] = [];
  const durations: number[] = [];
  if (sequence) {
    frameMs.push(sequence.frameMs);
    durations.push(sequence.srcs.length * sequence.frameMs);
  }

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
