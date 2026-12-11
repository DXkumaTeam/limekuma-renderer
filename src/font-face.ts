/**
 * Fonts and the Takumi render entry points.
 *
 * There is no `registerFont` table: template repositories ship a `fonts.css`
 * of `@font-face` rules, injected as a stylesheet on each render. Its URLs are
 * relative to RESOURCES_ROOT and `fontFetch` resolves them there (or reads
 * `file:` URLs, or falls back to the network). Takumi prepares a document by
 * fetching the face files first (`prepare`/`prepareAnimation`), then renders.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { Renderer } from "@takumi-rs/core";
import type { ImageSource, PrepareAnimationOptions, PreparedRenderOptions, RenderAnimationOptions, RenderOptions } from "@takumi-rs/core";

import { resourcesRoot } from "./assets";
import { templatesRoot } from "./ssr";

let shared: Promise<Renderer> | null = null;
let css: string | null = null;
let cssRoot = "";

/** The process-wide renderer, with no fonts registered up front. */
export function renderer(): Promise<Renderer> {
  shared ??= Promise.resolve(new Renderer());
  return shared;
}

/** The mounted templates repository's `fonts.css`, empty when it ships none. */
export function fontFaceCss(): string {
  const root = templatesRoot();
  if (!root) return "";
  if (css !== null && cssRoot === root) return css;
  const path = join(root, "fonts.css");
  css = existsSync(path) ? readFileSync(path, "utf8") : "";
  cssRoot = root;
  return css;
}

/**
 * Fetches a `@font-face` file: resource-relative paths resolve under
 * RESOURCES_ROOT, `file:` URLs are read directly and the rest go out to the
 * network.
 */
export async function fontFetch(url: string): Promise<Response> {
  if (url.startsWith("file:")) return new Response(await Bun.file(fileURLToPath(url)).arrayBuffer());
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return fetch(url);
  return new Response(await Bun.file(join(resourcesRoot(), url)).arrayBuffer());
}

function styled<T extends { css?: RenderOptions["css"] }>(options: T): T {
  return { ...options, css: [...(options.css ?? []), fontFaceCss()] };
}

/** Renders one document still with the font stylesheet applied. */
export async function renderHtml(html: string, images: ImageSource[], options: RenderOptions): Promise<Buffer> {
  const instance = await renderer();
  const prepared = await instance.prepare(html, {
    ...styled(options),
    images: { sources: images, fetch: fontFetch },
  });
  return instance.render(prepared, options as PreparedRenderOptions);
}

/** Renders one document timeline with the font stylesheet applied. */
type AnimationLayout = Omit<RenderAnimationOptions, "scenes">;

export async function renderAnimated(html: string, images: ImageSource[], durationMs: number, options: AnimationLayout): Promise<Buffer> {
  const instance = await renderer();
  const layout: PrepareAnimationOptions = styled({ ...options, scenes: [{ node: html, durationMs }] });
  const prepared = await instance.prepareAnimation({
    ...layout,
    images: { sources: images, fetch: fontFetch },
  });
  return instance.renderAnimation(prepared, options);
}
