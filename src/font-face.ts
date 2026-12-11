/**
 * Fonts and the Takumi render entry points.
 *
 * There is no `registerFont` table: every family is a `@font-face` rule with a
 * `file://` source, injected as a stylesheet on each render. Takumi prepares a
 * document by fetching the face files first (`prepare`/`prepareAnimation`),
 * then renders it; files are read through the cache-friendly `fontFetch`.
 *
 * Families are role-split so CSS stacks keep the layout intent: `<Role>Latin`
 * is the SF-Compact face (no CJK, so Takumi falls through), `<Role>CJK` the
 * rounded mgenplus face and `<Role>Fallback` Alibaba Health. `Sc*` are the
 * Chinese body faces of the information sheets.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { Renderer } from "@takumi-rs/core";
import type { ImageSource, PrepareAnimationOptions, PreparedRenderOptions, RenderAnimationOptions, RenderOptions } from "@takumi-rs/core";

import { resourcesRoot } from "./assets";

/** Family -> file under RESOURCES_ROOT/Font. */
const FAMILIES: Record<string, string[]> = {
  MediumLatin: ["SF-Compact-Rounded-Medium.otf"],
  MediumCJK: ["rounded-mgenplus-1c-medium.ttf"],
  MediumFallback: ["AlibabaHealthFont20CN-85B.TTF"],
  BoldLatin: ["SF-Compact-Rounded-Bold.otf"],
  BoldCJK: ["rounded-mgenplus-1c-bold.ttf"],
  BoldFallback: ["AlibabaHealthFont20CN-85B.TTF"],
  HeavyLatin: ["SF-Compact-Rounded-Heavy.otf"],
  HeavyCJK: ["rounded-mgenplus-1c-heavy.ttf"],
  HeavyFallback: ["AlibabaHealthFont20CN-85B.TTF"],
  RobinEbLatin: ["FOT-RodinProN-EB.otf"],
  ScRegularCJK: ["AlibabaHealthFont20CN-45R.TTF"],
  ScBoldCJK: ["AlibabaHealthFont20CN-85B.TTF"],
  ScRegularFallback: ["NotoSansSymbols-Regular.ttf"],
  ScBoldFallback: ["NotoSansSymbols2-Regular.ttf"],
};

let shared: Promise<Renderer> | null = null;
let css: string | null = null;
let cssRoot = "";

/** The process-wide renderer, with no fonts registered up front. */
export function renderer(): Promise<Renderer> {
  shared ??= Promise.resolve(new Renderer());
  return shared;
}

/** `@font-face` rules for every face present under the current resource root. */
export function fontFaceCss(): string {
  const root = resourcesRoot();
  if (css !== null && cssRoot === root) return css;
  const dir = join(root, "Font");
  const rules: string[] = [];
  for (const [family, files] of Object.entries(FAMILIES)) {
    for (const file of files) {
      const path = join(dir, file);
      if (!existsSync(path)) continue;
      rules.push(`@font-face{font-family:${family};src:url("${pathToFileURL(path).href}")}`);
    }
  }
  css = rules.join("");
  cssRoot = root;
  return css;
}

/** Fetches a `@font-face` file from disk; other URLs go through global fetch. */
export async function fontFetch(url: string): Promise<Response> {
  if (!url.startsWith("file:")) return fetch(url);
  return new Response(await Bun.file(fileURLToPath(url)).arrayBuffer());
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
