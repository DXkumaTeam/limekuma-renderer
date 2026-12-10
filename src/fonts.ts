/**
 * Shared renderer with the resource fonts registered.
 *
 * Each font family is split into ordered roles so a CSS stack keeps the
 * layout's intent: `<Family>Latin` is the SF-Compact face (it carries no CJK,
 * so Takumi must fall through), `<Family>CJK` the rounded mgenplus face and
 * `<Family>Fallback` Alibaba Health behind it.
 */

import { readFileSync } from "node:fs";

import { Renderer } from "@takumi-rs/core";

import { fontNamespaces, resolveFontFiles } from "./assets";

let shared: Promise<Renderer> | null = null;

/** The process-wide renderer, built on first use. */
export function renderer(): Promise<Renderer> {
  shared ??= (async () => {
    const created = new Renderer();
    for (const family of fontNamespaces()) {
      const name = family.replace(/Font$/, "");
      for (const file of resolveFontFiles(family)) {
        const suffix = /\.otf$/i.test(file) ? "Latin" : /mgenplus/i.test(file) ? "CJK" : /Alibaba/i.test(file) ? "Fallback" : "";
        if (!suffix) continue;
        await created.registerFont({ name: `${name}${suffix}`, data: readFileSync(file) });
      }
    }
    return created;
  })();
  return shared;
}

/** CSS font stack for a family namespace. */
export function fontStack(family: string): string {
  const name = family.replace(/Font$/, "");
  return `${name}Latin, ${name}CJK, ${name}Fallback`;
}
