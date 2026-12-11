/**
 * Information sheet pipelines: chart, record and theory sheets.
 *
 * All three share the bot's PIL geometry, the 1300px background assets and the
 * same header; the theory sheet computes its loss table locally from fractions.
 */

import { render } from "svelte/server";

import { assetSlot, cachedSlot, staticSlot } from "./assets";
import type { ChartSheetData, RecordSheetData, SheetSlots, TheorySheetData } from "./page-types";
import { ImageBag } from "./images";
import type { RenderDocument } from "./render-doc";
import { effectiveRank } from "./sheet-rank";
import { COMBO, LEVELS, RANKS, SYNC } from "./sheet-const";
import { component } from "./ssr";

const SHEET_WIDTH = 1300;
const TYPE_NAMES = ["Standard", "Standard", "DX", "Utage"];

async function jacketSlot(bag: ImageBag, data: ChartSheetData | RecordSheetData | TheorySheetData) {
  return (await assetSlot(bag, "Jacket", data.song.jacketUrl)) ?? cachedSlot(bag, "Jacket", String(data.song.songId));
}

async function commonSlots(bag: ImageBag, data: ChartSheetData | RecordSheetData | TheorySheetData): Promise<SheetSlots> {
  return {
    jacket: await jacketSlot(bag, data),
    genreType: staticSlot(bag, "ChartType", data.utage ? "Utage" : (TYPE_NAMES[data.song.type] ?? "Standard"), data.utage ? 0.5 : 0.7),
    version: data.utage ? undefined : staticSlot(bag, "Version", data.song.versionTitle, 0.8),
  };
}

export async function buildChartSheet(data: ChartSheetData): Promise<RenderDocument & { height: number }> {
  const bag = new ImageBag();
  const slots = await commonSlots(bag, data);
  slots.background = staticSlot(bag, "Chart", data.utage ? "utage" : "common");
  slots.levelPlus = await Promise.all(
    data.charts.map((chart) => (chart.level.includes("+") ? staticSlot(bag, "LevelPlus", LEVELS[chart.difficulty], 1) : undefined)),
  );
  const { module, css: scoped, size } = await component<any>("ChartSheet.svelte");
  const { width, height } = size?.(data) ?? { width: SHEET_WIDTH, height: 2000 };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function buildRecordSheet(data: RecordSheetData): Promise<RenderDocument & { height: number }> {
  const bag = new ImageBag();
  const slots = await commonSlots(bag, data);
  slots.background = staticSlot(bag, "RecordsInfo", data.utage ? "utage" : "common");
  slots.levelPlus = await Promise.all(
    data.charts.map((chart) => (chart.level.includes("+") ? staticSlot(bag, "LevelPlus", LEVELS[chart.difficulty], 1) : undefined)),
  );
  slots.rank = await Promise.all(
    data.charts.map((chart) => {
      const rank = data.utage ? effectiveRank(chart.achievements, chart.rank, data.charts.length) : chart.rank;
      return chart.achievements == null ? undefined : staticSlot(bag, "AchievementsRank", RANKS[rank ?? 0] ?? "D", 0.5);
    }),
  );
  slots.combo = await Promise.all(
    data.charts.map((chart) => (chart.comboFlag ? staticSlot(bag, "Combo", COMBO[chart.comboFlag], 0.523) : undefined)),
  );
  slots.sync = await Promise.all(
    data.charts.map((chart) => (chart.syncFlag ? staticSlot(bag, "Sync", SYNC[chart.syncFlag], 0.523) : undefined)),
  );
  const { module, css: scoped, size } = await component<any>("RecordSheet.svelte");
  const { width, height } = size?.(data) ?? { width: SHEET_WIDTH, height: 2000 };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function buildTheorySheet(data: TheorySheetData): Promise<RenderDocument & { height: number }> {
  const bag = new ImageBag();
  const slots = await commonSlots(bag, data);
  slots.background = staticSlot(bag, "Achievements", "background");
  slots.levelBase = staticSlot(bag, "LevelBase", data.utage ? "Utage" : LEVELS[data.index]);
  slots.levelPlus = await Promise.all(
    data.charts.map((entry, i) =>
      i === data.index && entry.level.includes("+") ? staticSlot(bag, "LevelPlus", LEVELS[data.index], 1) : undefined,
    ),
  );
  const { module, css: scoped, size } = await component<any>("TheorySheet.svelte");
  const { width, height } = size?.(data) ?? { width: SHEET_WIDTH, height: 2000 };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}
