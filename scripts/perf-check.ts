/**
 * Performance watchdog for the animated bests path.
 *
 * Builds the anime bests fixture and renders one still frame (no GIF encode, so
 * the job stays quick and the numbers are about the hot path: HTML packaging,
 * image bytes and raster time). Prints a table and emits GitHub warning
 * annotations when a metric exceeds its limit. Exit stays 0 unless `--strict`.
 *
 *   bun run scripts/perf-check.ts
 *   bun run scripts/perf-check.ts --strict
 *
 * Limits are generous for shared CI runners and can be overridden with
 * PERF_MAX_RENDER_MS / PERF_MAX_HTML_BYTES / PERF_MAX_IMAGE_BYTES / PERF_MAX_RSS_MB.
 */

import { fileURLToPath } from "node:url";

import { buildBestsPage, PAGE_HEIGHT, PAGE_WIDTH } from "../src/render-bests";
import { renderer } from "../src/fonts";

// CI has no resource tree or private templates repo: point at the committed
// fixtures so the measured path (frame packaging, image handoff, raster) is
// exercised without any cross-repository checkout.
const perfAssets = new URL("../perf-assets/", import.meta.url);
process.env.RESOURCES_ROOT ??= fileURLToPath(new URL("maimai/", perfAssets));
process.env.FRAMES_ROOT ??= fileURLToPath(new URL("frames/", perfAssets));
process.env.CACHE_ROOT ??= fileURLToPath(new URL("cache/", perfAssets));
process.env.TEMPLATES_ROOT ??= fileURLToPath(new URL("../test-templates/", import.meta.url));

const limit = (name: string, fallback: number): number => Number(process.env[name] ?? fallback);
const LIMITS = {
  buildMs: limit("PERF_MAX_BUILD_MS", 8000),
  renderMs: limit("PERF_MAX_RENDER_MS", 4000),
  htmlBytes: limit("PERF_MAX_HTML_BYTES", 262_144),
  imageBytes: limit("PERF_MAX_IMAGE_BYTES", 8 * 1024 * 1024),
  rssBytes: limit("PERF_MAX_RSS_MB", 900) * 1024 * 1024,
};

const data = JSON.parse(await Bun.file(new URL("../fixtures/bests.json", import.meta.url)).text()) as { tags: string[] };
data.tags = ["anime"];
const instance = await renderer();

const buildStarted = performance.now();
const doc = await buildBestsPage(data as never);
const buildMs = performance.now() - buildStarted;
const htmlBytes = Buffer.byteLength(doc.html);
const imageBytes = doc.images.reduce((sum, image) => sum + image.data.byteLength, 0);

const renderStarted = performance.now();
const png = await instance.render(doc.html, {
  width: PAGE_WIDTH,
  height: PAGE_HEIGHT,
  format: "png",
  timeMs: 300,
  images: doc.images,
});
const renderMs = performance.now() - renderStarted;
const rssBytes = process.memoryUsage().rss;

const rows: Array<[string, number, number, string]> = [
  ["build ms", buildMs, LIMITS.buildMs, "ms"],
  ["render ms", renderMs, LIMITS.renderMs, "ms"],
  ["html bytes", htmlBytes, LIMITS.htmlBytes, "B"],
  ["image bytes", imageBytes, LIMITS.imageBytes, "B"],
  ["rss bytes", rssBytes, LIMITS.rssBytes, "B"],
];

let failures = 0;
for (const [name, actual, max, unit] of rows) {
  const ok = actual <= max;
  if (!ok) failures++;
  console.log(`${ok ? "ok  " : "WARN"} ${name}: ${Math.round(actual)}${unit} (limit ${Math.round(max)}${unit})`);
  if (!ok) console.log(`::warning title=perf ${name}::${Math.round(actual)}${unit} exceeds ${Math.round(max)}${unit}`);
}
console.log(`png ${png.byteLength}B, failures ${failures}`);
if (process.argv.includes("--strict") && failures > 0) process.exit(1);
