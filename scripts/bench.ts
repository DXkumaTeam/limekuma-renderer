/**
 * Render benchmark: builds a fixture page and measures build/render time, HTML
 * size, images handed over and RSS. Run:
 *   bun run scripts/bench.ts [bests|score-list|record-card] [runs]
 */

import "./template-root";
import { renderBestsPageAnimation, buildBestsPage, PAGE_HEIGHT, PAGE_WIDTH } from "../src/render-bests";
import { renderer } from "../src/fonts";
import { buildListPage } from "../src/render-list";
import { buildRecordCard } from "../src/render-card";
import { renderDocument } from "../src/render-doc";

const name = process.argv[2] ?? "bests";
const runs = Number(process.argv[3] ?? 1);

const fixture = async (file: string) => JSON.parse(await Bun.file(new URL(`../fixtures/${file}`, import.meta.url)).text());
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

const mb = (n: number) => `${(n / 1048576).toFixed(2)}MB`;

for (let i = 0; i < runs; i++) {
  const started = performance.now();
  let html = "";
  let imageBytes = 0;
  let imageCount = 0;
  if (name === "bests") {
    const data = strip(await fixture("bests.json")) as { tags: string[] };
    if (process.env.TAGS) data.tags = process.env.TAGS.split(",");
    const doc = await buildBestsPage(data as never);
    html = doc.html;
    imageBytes = doc.images.reduce((sum, img) => sum + img.data.byteLength, 0);
    imageCount = doc.images.length;
    if (process.env.INLINE) {
      const t = performance.now();
      for (const img of doc.images) {
        html = html.replaceAll(img.src, `data:image/png;base64,${Buffer.from(new Uint8Array(img.data)).toString("base64")}`);
      }
      console.log(`inlined in ${(performance.now() - t).toFixed(0)}ms html=${mb(html.length)}`);
    }
    const built = performance.now();
    const useImages = process.env.INLINE ? undefined : doc.images;
    const out =
      process.env.MODE === "static"
        ? {
            body: await (
              await renderer()
            ).render(html, { width: PAGE_WIDTH, height: PAGE_HEIGHT, format: "png", timeMs: 300, images: useImages }),
          }
        : await renderDocument(process.env.INLINE ? { ...doc, html, images: [] } : doc, PAGE_WIDTH, PAGE_HEIGHT);
    console.log(
      `bests build=${(built - started).toFixed(0)}ms render=${(performance.now() - built).toFixed(0)}ms html=${mb(html.length)} images=${imageCount}/${mb(imageBytes)} out=${mb(out.body.byteLength)} rss=${mb(process.memoryUsage().rss)}`,
    );
  } else if (name === "score-list") {
    const doc = await buildListPage(strip(await fixture("score-list.json")) as never);
    html = doc.html;
    imageBytes = doc.images.reduce((sum, img) => sum + img.data.byteLength, 0);
    imageCount = doc.images.length;
    const built = performance.now();
    const out = await renderDocument(doc, 1440, 2560);
    console.log(
      `score-list build=${(built - started).toFixed(0)}ms render=${(performance.now() - built).toFixed(0)}ms html=${mb(html.length)} images=${imageCount}/${mb(imageBytes)} out=${mb(out.body.byteLength)} rss=${mb(process.memoryUsage().rss)}`,
    );
  } else {
    const doc = await buildRecordCard(strip(await fixture("record-card.json")) as never);
    html = doc.html;
    imageBytes = doc.images.reduce((sum, img) => sum + img.data.byteLength, 0);
    imageCount = doc.images.length;
    const built = performance.now();
    const out = await renderDocument(doc, 1000, 315);
    console.log(
      `record-card build=${(built - started).toFixed(0)}ms render=${(performance.now() - built).toFixed(0)}ms html=${mb(html.length)} images=${imageCount}/${mb(imageBytes)} out=${mb(out.body.byteLength)} rss=${mb(process.memoryUsage().rss)}`,
    );
  }
}

// Keeps renderBestsPageAnimation reachable for ad-hoc animation runs.
export { renderBestsPageAnimation };
