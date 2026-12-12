/** Cover hint: one cropped jacket region, shown at its source position. */

import { render } from "svelte/server";

import { renderHtml } from "./font-face";
import { ImageBag } from "./images";
import type { CoverCropData } from "./page-types";
import type { RenderDocument } from "./render-doc";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export async function buildCoverCrop(data: CoverCropData): Promise<RenderDocument> {
  const bag = new ImageBag();
  const ctx = createSlotContext(bag, "cover", [], [], []);
  const factory = await slotsFor("CoverCrop.svelte");
  const slots = (await factory?.(data, ctx)) ?? {};
  const { module, css: scoped, size } = await component<any>("CoverCrop.svelte");
  const { width, height } = size?.(data) ?? { width: data.crop.w, height: data.crop.h };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function renderCoverCrop(data: CoverCropData): Promise<Buffer> {
  const doc = await buildCoverCrop(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
}
