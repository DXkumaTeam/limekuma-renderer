/**
 * Svelte SSR helper: compiles a component on first use and caches the module
 * together with its extracted CSS.
 *
 * Components come from the templates repository when `TEMPLATES_ROOT` points
 * at it (runtime mount), otherwise from `src/`. Svelte 5 does not inline
 * component styles into the server render, so the emitted CSS is prepended to
 * the document by the caller.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { compile } from "svelte/compiler";

interface Compiled<T> {
  module: T;
  css: string;
}

const cache = new Map<string, Promise<Compiled<unknown>>>();

/** Directory of the mounted template repository, or `null` when unset. */
export function templatesRoot(): string | null {
  return process.env.TEMPLATES_ROOT || null;
}

/** The compiled component module and its CSS for `file`. */
export function component<T>(file: string): Promise<Compiled<T>> {
  let pending = cache.get(file);
  if (!pending) {
    pending = (async () => {
      const external = templatesRoot() ? join(templatesRoot()!, file) : null;
      const fileUrl = external && existsSync(external) ? pathToFileURL(external) : new URL(`./${file}`, import.meta.url);
      const source = readFileSync(fileUrl, "utf8");
      const { js, css } = compile(source, { generate: "server", filename: file });
      // The compiled module is imported from a data: URL, which cannot resolve
      // relative specifiers; resolve them next to the component first, then
      // fall back to this directory so templates can reuse renderer modules.
      const code = js.code.replace(/(from\s+)["'](\.\/[^"']+)["']/g, (_, head: string, spec: string) => {
        const local = new URL(spec, fileUrl);
        const resolved = existsSync(fileURLToPath(local)) ? local : new URL(spec, import.meta.url);
        return `${head}${JSON.stringify(resolved.href)}`;
      });
      const module = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
      return { module: module.default as T, css: css?.code ?? "" };
    })();
    cache.set(file, pending);
  }
  return pending as Promise<Compiled<T>>;
}

/** Absolute path of the active template file, for cache diagnostics. */
export function templatePath(file: string): string {
  return fileURLToPath(new URL(`./${file}`, import.meta.url));
}
