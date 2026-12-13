/** Arcade queue status panel. */

import { render } from "svelte/server";

import { renderHtml } from "./font-face";
import { ImageBag } from "./images";
import type { QueuePanelData } from "./page-types";
import type { RenderDocument } from "./render-doc";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export const QUEUE_WIDTH = 900;
export const QUEUE_HEIGHT = 520;

export async function buildQueuePanel(data: QueuePanelData): Promise<RenderDocument> {
  const bag = new ImageBag();
  const ctx = createSlotContext(bag, "queue", [], [], []);
  const factory = await slotsFor("QueuePanel.svelte");
  const slots = (await factory?.(data, ctx)) ?? {};
  const { module, css: scoped, size } = await component<any>("QueuePanel.svelte");
  const { width, height } = size?.(data) ?? { width: QUEUE_WIDTH, height: QUEUE_HEIGHT };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function renderQueuePanel(data: QueuePanelData): Promise<Buffer> {
  const doc = await buildQueuePanel(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
}
