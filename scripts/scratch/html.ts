import type { BestsPageData } from "../../src/page-types";
import { buildBestsPage } from "../../src/render-bests";
const data: BestsPageData = {
  user: {
    name: "プレイヤー",
    dxRating: 5392,
    ratingRank: "Rainbow",
    titleColor: "Gold",
    title: "t",
    gradeRank: "FirstDan",
    classRank: "Legend",
    iconId: 1,
    plateId: 1,
    frameId: 1,
    prober: "DivingFish",
    mayMasked: false,
  },
  everRecords: [],
  currentRecords: [],
  everRating: 2692,
  currentRating: 2700,
  tags: ["anime", "fit_level"],
  version: "v",
  now: "n",
};
const { html } = await buildBestsPage(data);
const idx = html.indexOf("最佳");
console.log(html.slice(idx - 200, idx + 900));
