/** Nameplate, frame or icon picker grid. */

import { render } from "svelte/server";

import { assetSlot } from "./assets";
import type { CacheKind } from "./assets";
import { renderHtml } from "./font-face";
import { ImageBag } from "./images";
import type { SettingPickerData, SettingPickerSlots } from "./page-types";
import type { RenderDocument } from "./render-doc";
import { component } from "./ssr";

const CACHE_KIND: Record<SettingPickerData["kind"], CacheKind> = { frame: "Frame", plate: "Plate", icon: "Icon" };

export async function buildSettingPicker(data: SettingPickerData): Promise<RenderDocument> {
  const bag = new ImageBag();
  const kind = CACHE_KIND[data.kind];
  const slots: SettingPickerSlots = {
    items: await Promise.all(data.items.map((item) => assetSlot(bag, kind, item.imageUrl))),
  };
  const { module, css: scoped, size } = await component<any>("SettingPicker.svelte");
  const { width, height } = size?.(data) ?? { width: 400, height: 400 };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function renderSettingPicker(data: SettingPickerData): Promise<Buffer> {
  const doc = await buildSettingPicker(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
}
