/**
 * Renders the information sheets from the PIL ground-truth fixture.
 *
 *   bun run scripts/preview-sheet.ts            # every variant
 *   bun run scripts/preview-sheet.ts chart      # one variant
 */

import "./template-root";
import { mkdirSync } from "node:fs";

import type { ChartSheetData, RecordSheetData, SheetSong, TheorySheetData } from "../src/page-types";
import { renderer } from "../src/fonts";
import type { RenderDocument } from "../src/render-doc";
import { buildChartSheet, buildRecordSheet, buildTheorySheet } from "../src/render-sheets";

const outDir = new URL("../artifacts/preview/sheet/", import.meta.url);
mkdirSync(outDir, { recursive: true });

const song = (utage = false): SheetSong => ({
  songId: 1234,
  title: "ワンダーランドのきみへ",
  artist: "アーティストA",
  bpm: 180,
  genre: utage ? "宴会場" : "オリジナル",
  type: utage ? 3 : 2,
  versionTitle: "maimai",
  jacketUrl: "",
});

const notes = [
  { tap: 520, hold: 310, slide: 180, touch: 60, break: 35 },
  { tap: 710, hold: 420, slide: 260, touch: 90, break: 55 },
  { tap: 880, hold: 540, slide: 330, touch: 120, break: 70 },
  { tap: 1100, hold: 700, slide: 410, touch: 160, break: 90 },
  { tap: 1300, hold: 820, slide: 480, touch: 190, break: 110 },
];
const levels = ["3", "7", "10+", "13+", "14.4"];
const levelValues = [3, 7, 10.5, 13.9, 14.7];
const charters = ["", "", "譜師A", "譜師B", "譜師C"];
const fits = [3, 7.2, 10.6, 13.9, 14.7];

const chartData = (utage = false): ChartSheetData => {
  const count = utage ? 2 : 5;
  return {
    song: song(utage),
    index: utage ? 1 : 0,
    utage,
    charts: Array.from({ length: count }, (_, i) => ({
      difficulty: i,
      level: utage ? "14?" : levels[i],
      levelValue: utage ? 14 : levelValues[i],
      fitRating: utage ? 14 : fits[i],
      notes: notes[i],
      charter: utage ? "" : charters[i],
    })),
  };
};

const recordData = (utage = false): RecordSheetData => {
  const count = utage ? 2 : 5;
  return {
    song: song(utage),
    index: 0,
    utage,
    charts: Array.from({ length: count }, (_, i) => ({
      difficulty: i,
      level: utage ? "14?" : levels[i],
      levelValue: utage ? 14 : levelValues[i],
      achievements: utage ? 100.5 : [100.5, 99.5, 98.5, 97.5, 100.0][i],
      rank: utage ? 13 : 13 - i,
      comboFlag: utage ? 4 : [4, 3, 2, 1, 0][i],
      syncFlag: utage ? 5 : [5, 4, 3, 2, 1][i],
      chartRating: utage ? 0 : 300 + i,
    })),
  };
};

const theoryData = (utage = false): TheorySheetData => ({
  song: song(utage),
  index: utage ? 1 : 4,
  utage,
  charts: notes.map((note, i) => ({
    difficulty: i,
    level: utage ? "14?" : levels[i],
    levelValue: utage ? 14 : levelValues[i],
    notes: note,
    charter: utage ? "" : charters[i],
  })),
});

async function shoot(name: string, doc: RenderDocument & { height: number }) {
  const png = await (await renderer()).render(doc.html, { width: 1300, height: doc.height, format: "png", images: doc.images });
  await Bun.write(new URL(`${name}.png`, outDir), png);
  console.log(name);
}

const wanted = process.argv[2];
if (!wanted || wanted === "chart") await shoot("chart", await buildChartSheet(chartData()));
if (!wanted || wanted === "record") await shoot("record", await buildRecordSheet(recordData()));
if (!wanted || wanted === "theory") await shoot("theory", await buildTheorySheet(theoryData()));
if (!wanted || wanted === "utage-chart") await shoot("utage-chart", await buildChartSheet(chartData(true)));
if (!wanted || wanted === "utage-record") await shoot("utage-record", await buildRecordSheet(recordData(true)));
if (!wanted || wanted === "utage-theory") await shoot("utage-theory", await buildTheorySheet(theoryData(true)));
