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

const { renderHtml } = await import("../src/font-face");
const { buildRecordCard } = await import("../src/render-card");
const { buildListPage } = await import("../src/render-list");
const { buildBestsPage } = await import("../src/render-bests");
const { buildChartSheet, buildRecordSheet, buildTheorySheet } = await import("../src/render-sheets");
const { buildGalleryCaption } = await import("../src/render-gallery");
const { buildMenuPoster } = await import("../src/render-menu");
const { buildQueuePanel } = await import("../src/render-queue");
const { buildCheckReport } = await import("../src/render-check");
const { buildUptimeChart } = await import("../src/render-uptime");
const { buildCoverCrop } = await import("../src/render-cover");
const { buildSettingPicker } = await import("../src/render-settings");
const { buildWordleBoard, buildWordleRank } = await import("../src/render-wordle");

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
  build: () => Promise<RenderDocument>;
}

const load = async (name: string) => strip(await fixture(name)) as never;
const shots: Shot[] = [
  { name: "record-card", build: async () => buildRecordCard(await load("record-card.json")) },
  { name: "score-list", build: async () => buildListPage(await load("score-list.json")) },
  { name: "bests", build: async () => buildBestsPage(await load("bests.json")) },
  { name: "chart-sheet", build: async () => buildChartSheet(await load("chart-sheet.json")) },
  { name: "record-sheet", build: async () => buildRecordSheet(await load("record-sheet.json")) },
  { name: "theory-sheet", build: async () => buildTheorySheet(await load("theory-sheet.json")) },
  { name: "menu-poster", build: async () => buildMenuPoster(await load("menu-poster.json")) },
  { name: "queue-panel", build: async () => buildQueuePanel(await load("queue-panel.json")) },
  { name: "check-report", build: async () => buildCheckReport(await load("check-report.json")) },
  { name: "uptime-chart", build: async () => buildUptimeChart(await load("uptime-chart.json")) },
  { name: "gallery-caption", build: async () => buildGalleryCaption(await load("gallery-caption.json")) },
  { name: "cover-crop", build: async () => buildCoverCrop(await load("cover-crop.json")) },
  { name: "setting-picker", build: async () => buildSettingPicker(await load("setting-picker.json")) },
  { name: "wordle-board", build: async () => buildWordleBoard(await load("wordle-board.json")) },
  { name: "wordle-rank", build: async () => buildWordleRank(await load("wordle-rank.json")) },
];

let failures = 0;
for (const shot of shots) {
  try {
    const doc = await shot.build();
    const png = await renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
    // Empty resources leave flat placeholders; 250B still rules out a blank document.
    if (png.byteLength < 250) throw new Error(`suspiciously small image (${png.byteLength}B)`);
    console.log(`ok   ${shot.name} ${png.byteLength}B`);
  } catch (error) {
    failures++;
    console.log(`FAIL ${shot.name}: ${(error as Error).message}`);
  }
}

console.log(failures === 0 ? "templates rendered" : `templates failed: ${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
