import { buildListPage } from "../../src/render-list";
const data = {
  user: {
    name: "プレイヤー",
    dxRating: 15000,
    ratingRank: "Rainbow",
    titleColor: "Gold",
    title: "T",
    gradeRank: "FirstDan",
    classRank: "Legend",
    iconId: 1,
    plateId: 1,
    prober: "DivingFish",
    mayMasked: false,
  },
  records: [],
  pageNumber: 1,
  totalPages: 1,
  rankCounts: [0, 0, 1, 2, 4, 0, 0],
  comboCounts: [8, 0, 0, 0, 0, 0, 0],
  totalCount: 8,
  startIndex: 0,
  tags: ["level"],
  condition: "14+",
  version: "v",
  now: "n",
};
const { html } = await buildListPage(data as never);
await Bun.write("artifacts/preview/list.html", html);
console.log("len", html.length, "hasName", html.includes("プレイヤー"), "hasPage", html.includes("1 / 1"));
console.log(html.slice(html.indexOf('class="page'), html.indexOf('class="page') + 400));
