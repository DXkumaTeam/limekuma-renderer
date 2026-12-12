/** Gallery caption: one picture's thumbnail with its id, likes and NSFW mark. */

import { render } from "svelte/server";

import { renderHtml } from "./font-face";
import { ImageBag } from "./images";
import type { GalleryCaptionData } from "./page-types";
import type { RenderDocument } from "./render-doc";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export const GALLERY_WIDTH = 500;
export const GALLERY_HEIGHT = 564;

export async function buildGalleryCaption(data: GalleryCaptionData): Promise<RenderDocument> {
  const bag = new ImageBag();
  const ctx = createSlotContext(bag, "gallery", [], [], []);
  const factory = await slotsFor("GalleryCaption.svelte");
  const slots = (await factory?.(data, ctx)) ?? {};
  const { module, css: scoped, size } = await component<any>("GalleryCaption.svelte");
  const { width, height } = size?.(data) ?? { width: GALLERY_WIDTH, height: GALLERY_HEIGHT };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function renderGalleryCaption(data: GalleryCaptionData): Promise<Buffer> {
  const doc = await buildGalleryCaption(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
}
