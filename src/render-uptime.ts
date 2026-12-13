/** Latency history chart. */

import { render } from "svelte/server";

import { renderHtml } from "./font-face";
import { ImageBag } from "./images";
import type { UptimeChartData } from "./page-types";
import type { RenderDocument } from "./render-doc";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export const UPTIME_WIDTH = 1000;
export const UPTIME_HEIGHT = 640;

export async function buildUptimeChart(data: UptimeChartData): Promise<RenderDocument> {
  const bag = new ImageBag();
  const ctx = createSlotContext(bag, "uptime", [], [], []);
  const factory = await slotsFor("UptimeChart.svelte");
  const slots = (await factory?.(data, ctx)) ?? {};
  const { module, css: scoped, size } = await component<any>("UptimeChart.svelte");
  const { width, height } = size?.(data) ?? { width: UPTIME_WIDTH, height: UPTIME_HEIGHT };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function renderUptimeChart(data: UptimeChartData): Promise<Buffer> {
  const doc = await buildUptimeChart(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
}
