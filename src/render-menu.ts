/** Menu poster: a decorative banner with the page title. */

import { render } from "svelte/server";

import { renderHtml } from "./font-face";
import { ImageBag } from "./images";
import type { MenuPosterData } from "./page-types";
import type { RenderDocument } from "./render-doc";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export const POSTER_WIDTH = 1000;
export const POSTER_HEIGHT = 315;

export async function buildMenuPoster(data: MenuPosterData): Promise<RenderDocument> {
  const bag = new ImageBag();
  const ctx = createSlotContext(bag, "poster", [], [], []);
  const factory = await slotsFor("MenuPoster.svelte");
  const slots = (await factory?.(data, ctx)) ?? {};
  const { module, css: scoped, size } = await component<any>("MenuPoster.svelte");
  const { width, height } = size?.(data) ?? { width: POSTER_WIDTH, height: POSTER_HEIGHT };
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function renderMenuPoster(data: MenuPosterData): Promise<Buffer> {
  const doc = await buildMenuPoster(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
}
