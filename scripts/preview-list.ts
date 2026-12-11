/**
 * Renders a score-list page from synthetic records for visual checking.
 *
 *   bun run scripts/preview-list.ts            # still + a short GIF
 *   bun run scripts/preview-list.ts static     # still only
 *
 * `N` sets how many cards are laid out (default 8, max 55).
 */

import "./template-root";
import { mkdirSync } from "node:fs";

import type { RecordCardData } from "../src/card-types";
import type { ListPageData } from "../src/page-types";
import { renderListPage, renderListPageAnimation } from "../src/render-list";

const outDir = new URL("../artifacts/preview/", import.meta.url);
mkdirSync(outDir, { recursive: true });

const count = Math.min(Number(process.env.N ?? 8), 55);

const record = (index: number): RecordCardData => ({
  difficulty: index % 3 === 0 ? 4 : index % 3 === 1 ? 3 : 2,
  songId: 1234 + index,
  songType: index % 2 === 0 ? 2 : 0,
  title: index % 2 === 0 ? "ワンダーランドのきみへ" : "Grievous Lady",
  levelValue: 12 + (index % 4) + 0.2,
  totalDXScore: 1500,
  dxScore: 1500,
  dxScoreRank: 5,
  rank: 13 - (index % 3),
  achievements: 100.5 - index * 0.02,
  comboFlag: 4,
  syncFlag: 5,
  dxRating: 340 - index,
  extraInfo: 2,
  tags: index % 3 === 0 ? ["anime", "fit_level"] : ["fit_level"],
  sn: index + 1,
});

const data: ListPageData = {
  user: {
    name: "プレイヤー",
    dxRating: 15000,
    ratingRank: "Rainbow",
    titleColor: "Gold",
    title: "テストプレイヤー",
    gradeRank: "FirstDan",
    classRank: "Legend",
    iconId: 1,
    plateId: 1,
    frameId: 1,
    prober: "DivingFish",
    mayMasked: false,
  },
  records: Array.from({ length: count }, (_, index) => record(index)),
  pageNumber: 1,
  totalPages: 1,
  rankCounts: [0, 0, 1, 2, 4, 0, 0],
  comboCounts: [8, 0, 0, 0, 0, 0, 0],
  totalCount: count,
  startIndex: 0,
  tags: ["level"],
  condition: "14+",
  version: "Ver.LI26.20-A",
  now: "2026/12/9 20:00+08",
};

const still = await renderListPage(data);
await Bun.write(new URL("list.png", outDir), still);
console.log(`still ${still.byteLength}B`);

if (process.argv[2] !== "static") {
  const started = performance.now();
  const gif = await renderListPageAnimation(data, Number(process.env.FPS ?? 12));
  await Bun.write(new URL("list.gif", outDir), gif);
  console.log(
    `gif ${gif.byteLength}B in ${(performance.now() - started).toFixed(0)}ms rss=${(process.memoryUsage().rss / 1048576).toFixed(0)}MB`,
  );
}
