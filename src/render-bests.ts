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
import { renderer } from "./fonts";
import { framePlan } from "./sampling";
import type { RenderDocument } from "./render-doc";
import { buildFrameSequence } from "./frames";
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
  const slots: BestsSlots = {
    background: undefined,
    frame: (await assetSlot("Frame", data.user.frameUrl, 0.95)) ?? cachedSlot("Frame", String(data.user.frameId), 0.95),
    plate: (await assetSlot("Plate", data.user.plateUrl, 0.95)) ?? cachedSlot("Plate", String(data.user.plateId), 0.95),
    icon: (await assetSlot("Icon", data.user.iconUrl, 0.74)) ?? cachedSlot("Icon", String(data.user.iconId), 0.74),
    namebase: staticSlot("Global", "namebase"),
    ratingRank: staticSlot("DXRatingRank", data.user.ratingRank, 0.95),
    titleBackdrop: staticSlot("Title", data.user.titleColor, 0.95),
    classRank: staticSlot("Class", data.user.classRank, 0.77),
    gradeRank: staticSlot("Grade", data.user.gradeRank, 0.214),
    plate2: second ? ((await assetSlot("Plate", second.plateUrl, 0.95)) ?? cachedSlot("Plate", String(second.plateId), 0.95)) : undefined,
    ratingRank2: second ? staticSlot("DXRatingRank", second.ratingRank, 0.95) : undefined,
    titleBackdrop2: second ? staticSlot("Title", second.titleColor, 0.95) : undefined,
    classRank2: second ? staticSlot("Class", second.classRank, 0.77) : undefined,
    gradeRank2: second ? staticSlot("Grade", second.gradeRank, 0.214) : undefined,
    sideIcon0: second ? staticSlot("SideIcon", "0", 0.74) : undefined,
    sideIcon1: second ? staticSlot("SideIcon", "1", 0.74) : undefined,
    proberStatus2: second ? staticSlot("ProberStatus", "on") : undefined,
    proberIcon2: second ? staticSlot("Prober", second.prober) : undefined,
    proberStatus: staticSlot("ProberStatus", common && data.user.mayMasked ? "warning" : mismatch ? "off" : "on"),
    proberIcon: staticSlot("Prober", data.user.prober),
    frameOutline: staticSlot("Global", "frame_outline", 0.745),
    descBase: common && (data.user.mayMasked || mismatch) ? staticSlot("Global", "descbase") : undefined,
    ratingBase: undefined,
    levelSuggestion: undefined,
  };

  if (data.tags.includes("level_seg")) slots.levelSuggestion = staticSlot("Global", "level_suggestion");
  if (anime) slots.ratingBase = staticSlot("Global", "ratingbase");

  // Background: exported sequence when the `anime` tag is set, static otherwise.
  const sequence = anime ? resolveFrameSequence("Bests", "animation") : null;
  if (sequence) {
    const built = buildFrameSequence(sequence, "bests-bg");
    css.push(built.css);
    slots.background = { html: built.html, width: PAGE_WIDTH, height: PAGE_HEIGHT };
  } else {
    slots.background = staticSlot("Bests", anime ? "animation" : "static");
  }

  const frameMs: number[] = [];
  const durations: number[] = [];
  if (sequence) {
    frameMs.push(sequence.frameMs);
    durations.push(sequence.srcs.length * sequence.frameMs);
  }

  const everCards: string[] = [];
  for (const [index, record] of data.everRecords.entries()) {
    const card = await buildRecordCard(record, `ever-${index}`);
    everCards.push(card.html);
    frameMs.push(...card.frameMs);
    durations.push(...card.durations);
  }
  const currentCards: string[] = [];
  for (const [index, record] of data.currentRecords.entries()) {
    const card = await buildRecordCard(record, `current-${index}`);
    currentCards.push(card.html);
    frameMs.push(...card.frameMs);
    durations.push(...card.durations);
  }

  const { module, css: scoped } = await component<any>("BestsPage.svelte");
  const rendered = render(module, { props: { data, slots, everCards, currentCards, css: css.join("") } });
  return { html: `<style>${scoped}</style>${rendered.body}`, frameMs, durations };
}

/** Renders the page as a still, `timeMs` into the animation timeline. */
export async function renderBestsPage(data: BestsPageData, timeMs = 0): Promise<Buffer> {
  const { html } = await buildBestsPage(data);
  return (await renderer()).render(html, { width: PAGE_WIDTH, height: PAGE_HEIGHT, format: "png", timeMs });
}

/** Renders the page as an animated GIF over one frame cycle. */
export async function renderBestsPageAnimation(data: BestsPageData, fps = 12): Promise<Buffer> {
  const doc = await buildBestsPage(data);
  return (await renderer()).renderAnimation({
    scenes: [{ node: doc.html, durationMs: framePlan(doc.frameMs, doc.durations)?.durationMs ?? 2075 }],
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    format: "gif",
    fps,
  });
}
