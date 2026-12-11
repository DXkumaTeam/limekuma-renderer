/**
 * Compiles and renders every page template against an empty resource tree.
 *
 *   TEMPLATES_ROOT=/path/to/templates bun run scripts/check-templates.ts
 *
 * Used by the templates repository CI: it proves the mounted `.svelte` files
 * compile, SSR-run and produce image bytes even without the real resources
 * (missing slots degrade to empty elements). URLs are stripped so no network
 * fetch happens.
 */

import "./template-root";
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { RenderDocument } from "../src/render-doc";

if (!process.env.TEMPLATES_ROOT) {
  console.error("TEMPLATES_ROOT must point at the templates repository");
  process.exit(1);
}

const root = mkdtempSync(join(tmpdir(), "lkr-templates-"));
mkdirSync(join(root, "frames"));
mkdirSync(join(root, "cache"));
process.env.RESOURCES_ROOT = join(root, "maimai");
process.env.FRAMES_ROOT = join(root, "frames");
process.env.CACHE_ROOT = join(root, "cache");
mkdirSync(process.env.RESOURCES_ROOT);

const { renderer } = await import("../src/fonts");
const { buildRecordCard } = await import("../src/render-card");
const { buildListPage } = await import("../src/render-list");
const { buildBestsPage } = await import("../src/render-bests");
const { buildChartSheet, buildRecordSheet, buildTheorySheet } = await import("../src/render-sheets");

const fixture = async (name: string): Promise<Record<string, unknown>> =>
  JSON.parse(await Bun.file(new URL(`../fixtures/${name}`, import.meta.url)).text());

/** Removes `*Url` keys so the renderer does not try to fetch anything. */
const strip = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(strip);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([key]) => !key.endsWith("Url"))
        .map(([key, entry]) => [key, strip(entry)]),
    );
  }
  return value;
};

interface Shot {
  name: string;
  width: number;
  height: number;
  build: () => Promise<RenderDocument>;
}

const load = async (name: string) => strip(await fixture(name)) as never;
const shots: Shot[] = [
  { name: "record-card", width: 1000, height: 480, build: async () => buildRecordCard(await load("record-card.json")) },
  { name: "score-list", width: 1440, height: 2560, build: async () => buildListPage(await load("score-list.json")) },
  { name: "bests", width: 1440, height: 2560, build: async () => buildBestsPage(await load("bests.json")) },
  { name: "chart-sheet", width: 1300, height: 2000, build: async () => buildChartSheet(await load("chart-sheet.json")) },
  { name: "record-sheet", width: 1300, height: 2000, build: async () => buildRecordSheet(await load("record-sheet.json")) },
  { name: "theory-sheet", width: 1300, height: 2000, build: async () => buildTheorySheet(await load("theory-sheet.json")) },
];

let failures = 0;
for (const shot of shots) {
  try {
    const doc = await shot.build();
    const png = await (await renderer()).render(doc.html, { width: shot.width, height: shot.height, format: "png", images: doc.images });
    if (png.byteLength < 1000) throw new Error(`suspiciously small image (${png.byteLength}B)`);
    console.log(`ok   ${shot.name} ${png.byteLength}B`);
  } catch (error) {
    failures++;
    console.log(`FAIL ${shot.name}: ${(error as Error).message}`);
  }
}

console.log(failures === 0 ? "templates rendered" : `templates failed: ${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
