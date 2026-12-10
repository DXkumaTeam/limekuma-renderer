/**
 * Shared renderer with the resource fonts registered.
 *
 * Families are listed here instead of a resource manifest; each family is
 * split into ordered roles so a CSS stack keeps the layout's intent:
 * `<Family>Latin` is the SF-Compact face (no CJK, so Takumi falls through),
 * `<Family>CJK` the rounded mgenplus face and `<Family>Fallback` Alibaba Health.
 * The SC faces are the Chinese body faces used by the info sheets.
 */

import { existsSync, readFileSync } from "node:fs";

import { Renderer } from "@takumi-rs/core";

import { resourcesRoot } from "./assets";

interface FontFiles {
  latin: string;
  cjk: string;
  fallback: string;
}

const FAMILIES: Record<string, FontFiles> = {
  MediumFont: {
    latin: "SF-Compact-Rounded-Medium.otf",
    cjk: "rounded-mgenplus-1c-medium.ttf",
    fallback: "AlibabaHealthFont20CN-85B.TTF",
  },
  BoldFont: {
    latin: "SF-Compact-Rounded-Bold.otf",
    cjk: "rounded-mgenplus-1c-bold.ttf",
    fallback: "AlibabaHealthFont20CN-85B.TTF",
  },
  HeavyFont: {
    latin: "SF-Compact-Rounded-Heavy.otf",
    cjk: "rounded-mgenplus-1c-heavy.ttf",
    fallback: "AlibabaHealthFont20CN-85B.TTF",
  },
  RobinEbFont: { latin: "FOT-RodinProN-EB.otf", cjk: "", fallback: "" },
};

/** Extra faces for the information sheets (Chinese body text and symbols). */
const EXTRA_FONTS: Record<string, string> = {
  ScRegularCJK: "AlibabaHealthFont20CN-45R.TTF",
  ScBoldCJK: "AlibabaHealthFont20CN-85B.TTF",
  ScRegularFallback: "NotoSansSymbols-Regular.ttf",
  ScBoldFallback: "NotoSansSymbols2-Regular.ttf",
};

let shared: Promise<Renderer> | null = null;

/** Registers a font when the file exists; returns quietly when it does not. */
async function register(renderer: Renderer, name: string, file: string): Promise<void> {
  const path = `${resourcesRoot()}/Font/${file}`;
  if (file && existsSync(path)) await renderer.registerFont({ name, data: readFileSync(path) });
}

/** The process-wide renderer, built on first use. */
export function renderer(): Promise<Renderer> {
  shared ??= (async () => {
    const created = new Renderer();
    for (const [family, files] of Object.entries(FAMILIES)) {
      const name = family.replace(/Font$/, "");
      await register(created, `${name}Latin`, files.latin);
      await register(created, `${name}CJK`, files.cjk);
      await register(created, `${name}Fallback`, files.fallback);
    }
    for (const [name, file] of Object.entries(EXTRA_FONTS)) await register(created, name, file);
    return created;
  })();
  return shared;
}

/** CSS font stack for a family namespace. */
export function fontStack(family: string): string {
  const name = family.replace(/Font$/, "");
  return `${name}Latin, ${name}CJK, ${name}Fallback`;
}
