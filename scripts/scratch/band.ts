import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const load = async (p: string) =>
  r.render(`<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="width:1440px;height:2560px" />`, {
    width: 1440,
    height: 2560,
    format: "raw",
  });
const a = await load("C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/list-card.png");
const b = await load("artifacts/preview/list.png");
// find the vertical shift that best matches band x 300..700, y 140..320
for (const dy of [-20, -10, 0, 10, 20]) {
  let diff = 0,
    n = 0;
  for (let y = 160; y < 320; y++)
    for (let x = 300; x < 700; x++) {
      const oa = (y * 1440 + x) * 4,
        ob = ((y + dy) * 1440 + x) * 4;
      diff += Math.abs(a[oa] - b[ob]) + Math.abs(a[oa + 1] - b[ob + 1]) + Math.abs(a[oa + 2] - b[ob + 2]);
      n += 3;
    }
  console.log("dy", dy, "mean", (diff / n).toFixed(1));
}
