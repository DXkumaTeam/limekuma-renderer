/**
 * Renders a bests page from synthetic records for visual checking.
 *
 *   bun run scripts/preview-bests.ts            # still + a short GIF
 *   bun run scripts/preview-bests.ts static     # still only
 *
 * `EVER` / `CURRENT` set the section sizes (default 8/8), `TAGS` the tag list,
 * `P2` adds a second player for the `coop` / `steal` modes.
 */

import "./template-root";
import { mkdirSync } from "node:fs";

import type { RecordCardData } from "../src/card-types";
import type { BestsPageData, ListPageUser } from "../src/page-types";
import { renderBestsPage, renderBestsPageAnimation } from "../src/render-bests";

const outDir = new URL("../artifacts/preview/", import.meta.url);
mkdirSync(outDir, { recursive: true });

const everCount = Number(process.env.EVER ?? 8);
const currentCount = Number(process.env.CURRENT ?? 8);
const tags = process.env.TAGS?.split(",") ?? ["anime", "fit_level"];
const coop = tags.includes("coop");
const steal = tags.includes("steal");

const record = (index: number, base: number, rating: number): RecordCardData => ({
  difficulty: 4,
  songId: base + index,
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
  dxRating: rating,
  // Mirrors the legacy harness: coop stores the side index, steal the opponent rating.
  extraInfo: coop ? index % 2 : steal ? rating + 25 - index : 2,
  tags,
  sn: index + 1,
});

const everRecords = Array.from({ length: everCount }, (_, i) => record(i, 1234, 340 - i));
const currentRecords = Array.from({ length: currentCount }, (_, i) => ({
  ...record(i, 2234, 341 - i),
  sn: everCount + i + 1,
}));

const player2: ListPageUser | undefined =
  process.env.P2 === "1" || coop || steal
    ? {
        name: "对手",
        dxRating: 6800,
        ratingRank: "Yellow",
        titleColor: "Rainbow",
        title: "たいせん",
        gradeRank: "SecondDan",
        classRank: "SSS1",
        iconId: 1,
        plateId: 1,
        frameId: 1,
        prober: "Lxns",
        mayMasked: false,
      }
    : undefined;
const everRating = everRecords.reduce((sum, r) => sum + r.dxRating, 0);
const currentRating = currentRecords.reduce((sum, r) => sum + r.dxRating, 0);

const data: BestsPageData = {
  user: {
    name: "プレイヤー",
    dxRating: 6912,
    ratingRank: "Yellow",
    titleColor: "Gold",
    title: "テスト",
    gradeRank: "FirstDan",
    classRank: "Legend",
    iconId: 1,
    plateId: 1,
    frameId: 1,
    prober: "DivingFish",
    mayMasked: process.env.MAY_MASKED === "1",
  },
  everRecords,
  currentRecords,
  everRating,
  currentRating,
  player2,
  tags,
  version: "Ver.LI26.20-A",
  now: "2026/12/9 20:00+08",
};

if (tags.includes("level_seg")) {
  data.levelSeg = { everMax: 340, everMin: 333, currentMax: 341, currentMin: 334 };
}

const still = await renderBestsPage(data);
await Bun.write(new URL("bests.png", outDir), still);
console.log(`still ${still.byteLength}B`);

if (process.argv[2] !== "static") {
  const started = performance.now();
  const gif = await renderBestsPageAnimation(data, Number(process.env.FPS ?? 12));
  await Bun.write(new URL("bests.gif", outDir), gif);
  console.log(
    `gif ${gif.byteLength}B in ${(performance.now() - started).toFixed(0)}ms rss=${(process.memoryUsage().rss / 1048576).toFixed(0)}MB`,
  );
}
