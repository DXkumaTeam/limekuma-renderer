/** Nameplate, frame or icon picker grid. */

import { render } from "svelte/server";

import { renderHtml } from "./font-face";
import { ImageBag } from "./images";
import type { SettingPickerData } from "./page-types";
import type { RenderDocument } from "./render-doc";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export async function buildSettingPicker(data: SettingPickerData): Promise<RenderDocument> {
  const bag = new ImageBag();
  const ctx = createSlotContext(bag, "settings", [], [], []);
  const factory = await slotsFor("SettingPicker.svelte");
  const slots = (await factory?.(data, ctx)) ?? {};
  const { module, css: scoped, size } = await component<any>("SettingPicker.svelte");
  const { width, height } = size?.(data) ?? { width: 400, height: 400 };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function renderSettingPicker(data: SettingPickerData): Promise<Buffer> {
  const doc = await buildSettingPicker(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
}
