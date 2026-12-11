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

/** The compiled component module and its CSS for `file`. */
export function component<T>(file: string): Promise<Compiled<T>> {
  let pending = cache.get(file);
  if (!pending) {
    pending = (async () => {
      const fileUrl = templateFile(file);
      const source = readFileSync(fileUrl, "utf8");
      const { js, css } = compile(source, { generate: "server", filename: file });
      // The compiled module is imported from a data: URL, which cannot resolve
      // relative specifiers; resolve them next to the component first, then
      // fall back to this directory so templates can reuse renderer modules.
      // A specifier may omit its extension, so probe `.ts`/`.js` as well.
      const code = js.code.replace(/(from\s+)["'](\.\/[^"']+)["']/g, (_, head: string, spec: string) => {
        for (const base of [fileUrl, import.meta.url]) {
          for (const suffix of ["", ".ts", ".js"]) {
            const candidate = new URL(spec + suffix, base);
            if (existsSync(fileURLToPath(candidate))) return `${head}${JSON.stringify(candidate.href)}`;
          }
        }
        return `${head}${JSON.stringify(new URL(spec, fileUrl).href)}`;
      });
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
