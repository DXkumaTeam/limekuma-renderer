/**
 * Svelte SSR helper: compiles a component on first use and caches the module
 * together with its extracted CSS.
 *
 * Components come only from the templates repository mounted at
 * `TEMPLATES_ROOT` (required; there are no built-in templates). Svelte 5 does
 * not inline component styles into the server render, so the emitted CSS is
 * prepended to the document by the caller.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { compile } from "svelte/compiler";

import type { SlotsFactory } from "./slots";

export interface RenderSize {
  width: number;
  height: number;
}

interface Compiled<T> {
  module: T;
  css: string;
  size?: (data: any) => RenderSize;
}

const cache = new Map<string, Promise<Compiled<unknown>>>();

/** Directory of the mounted template repository, or `null` when unset. */
export function templatesRoot(): string | null {
  return process.env.TEMPLATES_ROOT || null;
}

function templateFile(file: string): URL {
  const root = templatesRoot();
  if (!root) throw new Error("TEMPLATES_ROOT is not set; mount the templates repository");
  const path = join(root, file);
  if (!existsSync(path)) throw new Error(`template ${file} not found under TEMPLATES_ROOT (${root})`);
  return pathToFileURL(path);
}

/**
 * Rewrites relative specifiers to file URLs, next to the template first and
 * then here, so templates can reuse renderer modules. A data: import cannot
 * resolve relatives, and a specifier may omit its extension.
 */
function rewriteImports(code: string, fileUrl: URL): string {
  return code.replace(/(from\s+)["'](\.\/[^"']+)["']/g, (_, head: string, spec: string) => {
    for (const base of [fileUrl, import.meta.url]) {
      for (const suffix of ["", ".ts", ".js"]) {
        const candidate = new URL(spec + suffix, base);
        if (existsSync(fileURLToPath(candidate))) return `${head}${JSON.stringify(candidate.href)}`;
      }
    }
    return `${head}${JSON.stringify(new URL(spec, fileUrl).href)}`;
  });
}

/** The compiled component module and its CSS for `file`. */
export function component<T>(file: string): Promise<Compiled<T>> {
  let pending = cache.get(file);
  if (!pending) {
    pending = (async () => {
      const fileUrl = templateFile(file);
      const source = readFileSync(fileUrl, "utf8");
      const { js, css } = compile(source, { generate: "server", filename: file });
      const code = rewriteImports(js.code, fileUrl);
      const module = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
      return {
        module: module.default as T,
        css: css?.code ?? "",
        size: (module as { size?: (data: any) => RenderSize }).size,
      };
    })();
    cache.set(file, pending);
  }
  return pending as Promise<Compiled<T>>;
}

/** Absolute path of the active template file, for cache diagnostics. */
export function templatePath(file: string): string {
  const root = templatesRoot();
  return root ? join(root, file) : "";
}

const slotsCache = new Map<string, Promise<SlotsFactory<any, any> | null>>();

/** The template's `<Component>.slots.ts` factory, or `null` when it ships none. */
export function slotsFor(file: string): Promise<SlotsFactory<any, any> | null> {
  let pending = slotsCache.get(file);
  if (!pending) {
    pending = (async () => {
      const root = templatesRoot();
      if (!root) return null;
      for (const ext of [".ts", ".js"]) {
        const path = join(root, file.replace(/\.svelte$/, `.slots${ext}`));
        if (!existsSync(path)) continue;
        const fileUrl = pathToFileURL(path);
        const source = rewriteImports(readFileSync(fileUrl, "utf8"), fileUrl);
        const code = new Bun.Transpiler({ loader: "ts" }).transformSync(source);
        const module = (await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`)) as {
          slots?: SlotsFactory<any, any>;
        };
        return typeof module.slots === "function" ? module.slots : null;
      }
      return null;
    })();
    slotsCache.set(file, pending);
  }
  return pending;
}
