import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const load = async (p: string) =>
  r.render(`<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="width:1440px;height:2560px" />`, {
    width: 1440,
    height: 2560,
    format: "raw",
  });
const a = await load("C:/Users/Administrator/source/repos/projectkuma/limekuma/artifacts/preview/bests-legacy.png");
const b = await load("artifacts/preview/bests.png");
let best = [1e18, 0, 0];
for (let dy = -30; dy <= 30; dy += 3)
  for (let dx = -30; dx <= 30; dx += 3) {
    let diff = 0,
      n = 0;
    for (let y = 160; y < 350; y += 2)
      for (let x = 700; x < 1050; x += 2) {
        const oa = (y * 1440 + x) * 4,
          ob = ((y + dy) * 1440 + x + dx) * 4;
        diff += Math.abs(a[oa] - b[ob]) + Math.abs(a[oa + 1] - b[ob + 1]) + Math.abs(a[oa + 2] - b[ob + 2]);
        n += 3;
      }
    const m = diff / n;
    if (m < best[0]) best = [m, dx, dy];
  }
console.log("best", best);
