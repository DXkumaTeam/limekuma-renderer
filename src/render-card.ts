/**
 * Record-card render pipeline: assets -> Svelte SSR -> Takumi.
 *
 * The card component is compiled once and rendered per request. Animated slots
 * become frame sequences; the document is then sampled at one `timeMs` for a
 * still or across the timeline for an animated file.
 */

import { render } from "svelte/server";

import { assetSlot, cachedSlot, resolveFrameSequence, resolveImageSrc, staticSlot } from "./assets";
import type { ResourceNamespace } from "./assets";
import type { RecordCardData, RecordCardSlots, Slot } from "./card-types";
import { renderer } from "./fonts";
import { buildFrameSequence } from "./frames";
import { ImageBag } from "./images";
import type { RenderDocument } from "./render-doc";
import { component } from "./ssr";

export const CARD_WIDTH = 1000;
export const CARD_HEIGHT = 315;

const RANKS = ["D", "C", "B", "BB", "BBB", "A", "AA", "AAA", "S", "SPlus", "SS", "SSPlus", "SSS", "SSSPlus"];
const COMBO = ["", "FullCombo", "FullComboPlus", "AllPerfect", "AllPerfectPlus"];
const SYNC = ["", "SyncPlay", "FullSync", "FullSyncPlus", "FullSyncDX", "FullSyncDXPlus"];
const DIFFICULTIES = ["Basic", "Advanced", "Expert", "Master", "ReMaster", "Utage"];

/**
 * Builds the card document. `frameName` seeds the keyframe names, so several
 * cards rendered into one document keep separate timelines. Pages pass their
 * own bag to share images across cards.
 */
export async function buildRecordCard(data: RecordCardData, frameName = "card", bag = new ImageBag()): Promise<RenderDocument> {
  const isMax = data.tags.includes("anime") && data.rank === 13 && data.dxRating >= 315 && data.difficulty >= 4;
  const css: string[] = [];
  const slots: RecordCardSlots = {};
  const frameMs: number[] = [];
  const durations: number[] = [];

  /** Frame sequence when exported, static image otherwise. */
  const animated = (ns: ResourceNamespace, key: string, name: string, blend?: "screen"): Slot | undefined => {
    const sequence = resolveFrameSequence(bag, ns, key);
    const fallback = staticSlot(bag, ns, key);
    if (!sequence) return fallback;
    const built = buildFrameSequence(sequence, `${frameName}-${name}`, blend);
    css.push(built.css);
    frameMs.push(sequence.frameMs);
    durations.push(built.durationMs);
    return { html: built.html, width: fallback?.width, height: fallback?.height };
  };

  if (isMax) {
    const key = data.difficulty === 5 ? "ReMaster" : "Master";
    slots.background = animated("RecordMax", key, "bg") ?? staticSlot(bag, "RecordMax", key);
    slots.maskJacket = animated("MaxMask", "jacket", "maskJacket", "screen") ?? staticSlot(bag, "MaxMask", "jacket");
    slots.maskRank = animated("MaxMask", "rank", "maskRank", "screen") ?? staticSlot(bag, "MaxMask", "rank");
    slots.maskCombo = animated("MaxMask", "combo", "maskCombo", "screen") ?? staticSlot(bag, "MaxMask", "combo");
  } else {
    slots.background = staticSlot(bag, "Record", DIFFICULTIES[data.difficulty] ?? "Dummy");
  }

  slots.jacket = (await assetSlot(bag, "Jacket", data.jacketUrl, 0.56)) ?? cachedSlot(bag, "Jacket", String(data.songId % 10000), 0.56);
  slots.rank = staticSlot(bag, "AchievementsRank", RANKS[data.rank] ?? "D", 0.88);
  slots.chartType = staticSlot(bag, "ChartType", data.songType === 2 ? "DX" : data.songType === 3 ? "Utage" : "Standard");
  slots.combo = staticSlot(bag, "ComboRecord", COMBO[data.comboFlag] ?? "", 1.2623);
  slots.sync = staticSlot(bag, "SyncRecord", SYNC[data.syncFlag] ?? "", 1.2623);
  slots.side = staticSlot(bag, "Side", String(data.extraInfo), 2);
  slots.star = (rank) => resolveImageSrc(bag, "DXScoreRank", String(rank)) ?? "";

  const { module, css: scoped } = await component<any>("RecordCard.svelte");
  const rendered = render(module, { props: { data, slots, css: css.join("") } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs, durations };
}

/** Renders one still of the card, `timeMs` into the animation timeline. */
export async function renderRecordCard(data: RecordCardData, timeMs = 0): Promise<Buffer> {
  const doc = await buildRecordCard(data);
  return (await renderer()).render(doc.html, { width: CARD_WIDTH, height: CARD_HEIGHT, format: "png", timeMs, images: doc.images });
}

/** Renders the card as an animated file over one 25-frame cycle. */
export async function renderRecordCardAnimation(data: RecordCardData, format: "gif" | "apng" | "webp" = "apng", fps = 12): Promise<Buffer> {
  const doc = await buildRecordCard(data);
  return (await renderer()).renderAnimation({
    scenes: [{ node: doc.html, durationMs: Math.round((25 / fps) * 1000) }],
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    format,
    fps,
    images: doc.images,
  });
}
