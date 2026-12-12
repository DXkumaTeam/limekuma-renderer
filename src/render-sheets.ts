/**
 * Information sheet pipelines: chart, record and theory sheets.
 *
 * All three share the bot's PIL geometry, the 1300px background assets and the
 * same header; the theory sheet computes its loss table locally from fractions.
 */

import { render } from "svelte/server";

import type { ChartSheetData, RecordSheetData, TheorySheetData } from "./page-types";
import { ImageBag } from "./images";
import type { RenderDocument } from "./render-doc";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

const SHEET_WIDTH = 1300;

async function sheetSlots(file: string, data: ChartSheetData | RecordSheetData | TheorySheetData) {
  const bag = new ImageBag();
  const ctx = createSlotContext(bag, "sheet", [], [], []);
  const factory = await slotsFor(file);
  return { bag, slots: (await factory?.(data, ctx)) ?? {} };
}

export async function buildChartSheet(data: ChartSheetData): Promise<RenderDocument & { height: number }> {
  const { bag, slots } = await sheetSlots("ChartSheet.svelte", data);
  const { module, css: scoped, size } = await component<any>("ChartSheet.svelte");
  const { width, height } = size?.(data) ?? { width: SHEET_WIDTH, height: 2000 };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function buildRecordSheet(data: RecordSheetData): Promise<RenderDocument & { height: number }> {
  const { bag, slots } = await sheetSlots("RecordSheet.svelte", data);
  const { module, css: scoped, size } = await component<any>("RecordSheet.svelte");
  const { width, height } = size?.(data) ?? { width: SHEET_WIDTH, height: 2000 };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function buildTheorySheet(data: TheorySheetData): Promise<RenderDocument & { height: number }> {
  const { bag, slots } = await sheetSlots("TheorySheet.svelte", data);
  const { module, css: scoped, size } = await component<any>("TheorySheet.svelte");
  const { width, height } = size?.(data) ?? { width: SHEET_WIDTH, height: 2000 };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}
