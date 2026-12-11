/**
 * Renders the record card from a synthetic record for visual checking.
 *
 *   bun run scripts/preview-card.ts            # animation-entry still + full animation
 *   bun run scripts/preview-card.ts static     # only the still
 *
 * Writes into artifacts/preview/. A jacket is generated into the cache if the
 * resource tree has none, so this runs without a live score source.
 */

import "./template-root";
import { existsSync, mkdirSync } from "node:fs";

import { Renderer } from "@takumi-rs/core";

import { cacheRoot, resourcesRoot } from "../src/assets";
import type { RecordCardData } from "../src/card-types";
import { renderRecordCard, renderRecordCardAnimation } from "../src/render-card";

const outDir = new URL("../artifacts/preview/", import.meta.url);
mkdirSync(outDir, { recursive: true });

// --- fake jacket -----------------------------------------------------------
const jackets = `${cacheRoot()}/jacket`;
mkdirSync(jackets, { recursive: true });
const jacketPath = `${jackets}/1234.png`;
if (!existsSync(jacketPath)) {
  const r = new Renderer();
  const png = await r.render(
    `<div style="width:400px;height:400px;background:linear-gradient(160deg,#6db3ff,#12234f 70%)"><div style="position:absolute;left:40px;top:150px;width:320px;height:120px;background:#ffd166;border-radius:16px"></div></div>`,
    { width: 400, height: 400, format: "png" },
  );
  await Bun.write(jacketPath, png);
}

// --- record ----------------------------------------------------------------
const base: RecordCardData = {
  difficulty: Number(process.env.D ?? 5),
  songId: 1234,
  songType: 2,
  title: "ワンダーランドのきみへ",
  levelValue: 14.2,
  totalDXScore: 0,
  dxScore: 0,
  dxScoreRank: 5,
  rank: 13,
  achievements: 100.5,
  comboFlag: 4,
  syncFlag: 5,
  dxRating: 340,
  extraInfo: 2,
  tags: (process.env.TAGS ?? "anime,fit_level").split(","),
  sn: 1,
};

const y = Number(process.env.Y ?? 0);
console.log("resources:", resourcesRoot());

const still = await renderRecordCard(base, y);
await Bun.write(new URL(`card-${base.difficulty}.png`, outDir), still);
console.log(`still ${still.byteLength}B`);

if (process.argv[2] !== "static") {
  const started = performance.now();
  const anim = await renderRecordCardAnimation(base, (process.env.FORMAT as "gif") ?? "apng", Number(process.env.FPS ?? 12));
  await Bun.write(new URL(`card.${process.env.FORMAT ?? "apng"}`, outDir), anim);
  console.log(
    `animation ${anim.byteLength}B in ${(performance.now() - started).toFixed(0)}ms rss=${(process.memoryUsage().rss / 1048576).toFixed(0)}MB`,
  );
}
