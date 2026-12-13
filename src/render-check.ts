/** Score legality report. */

import { render } from "svelte/server";

import { renderHtml } from "./font-face";
import { ImageBag } from "./images";
import type { CheckReportData } from "./page-types";
import type { RenderDocument } from "./render-doc";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export const CHECK_WIDTH = 900;
export const CHECK_HEIGHT = 460;

export async function buildCheckReport(data: CheckReportData): Promise<RenderDocument> {
  const bag = new ImageBag();
  const ctx = createSlotContext(bag, "check", [], [], []);
  const factory = await slotsFor("CheckReport.svelte");
  const slots = (await factory?.(data, ctx)) ?? {};
  const { module, css: scoped, size } = await component<any>("CheckReport.svelte");
  const { width, height } = size?.(data) ?? { width: CHECK_WIDTH, height: CHECK_HEIGHT };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function renderCheckReport(data: CheckReportData): Promise<Buffer> {
  const doc = await buildCheckReport(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
}
