import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const D = "C:/Users/Administrator/source/repos/projectkuma/limekuma/limekuma-printer/renderer-sidecar/artifacts/preview/";
const load = async (p: string) =>
  r.render(`<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="width:1440px;height:2560px" />`, {
    width: 1440,
    height: 2560,
    format: "raw",
  });
const a = await load(D + "bests-legacy.png");
const b = await load(D + "bests.png");
let best: [number, number, number] = [1e18, 0, 0];
for (let dy = -12; dy <= 12; dy++)
  for (let dx = -12; dx <= 12; dx++) {
    let diff = 0,
      n = 0;
    for (let y = 930; y < 1070; y += 2)
      for (let x = 725; x < 1060; x += 2) {
        const oa = (y * 1440 + x) * 4,
          ob = ((y + dy) * 1440 + x + dx) * 4;
        diff += Math.abs(a[oa] - b[ob]) + Math.abs(a[oa + 1] - b[ob + 1]) + Math.abs(a[oa + 2] - b[ob + 2]);
        n += 3;
      }
    const m = diff / n;
    if (m < best[0]) best = [m, dx, dy];
  }
console.log("best", best);
