/**
 * Svelte SSR helper: compiles a component on first use and caches the module
 * together with its extracted CSS.
 *
 * Svelte 5 does not inline component styles into the server render, so the
 * emitted CSS is prepended to the document by the caller.
 */

import { readFileSync } from "node:fs";

import { compile } from "svelte/compiler";

interface Compiled<T> {
  module: T;
  css: string;
}

const cache = new Map<string, Promise<Compiled<unknown>>>();

/** The compiled component module and its CSS for `file`. */
export function component<T>(file: string): Promise<Compiled<T>> {
  let pending = cache.get(file);
  if (!pending) {
    pending = (async () => {
      const source = readFileSync(new URL(`./${file}`, import.meta.url), "utf8");
      const { js, css } = compile(source, { generate: "server", filename: file });
      // The compiled module is imported from a data: URL, which cannot resolve
      // relative specifiers; absolve them to file URLs first.
      const code = js.code.replace(
        /(from\s+)["'](\.\/[^"']+)["']/g,
        (_, head: string, spec: string) => `${head}${JSON.stringify(new URL(spec, import.meta.url).href)}`,
      );
      const module = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`);
      return { module: module.default as T, css: css?.code ?? "" };
    })();
    cache.set(file, pending);
  }
  return pending as Promise<Compiled<T>>;
}
