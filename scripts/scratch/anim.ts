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
let d0 = 0,
  n = 0;
for (let y = 1300; y < 1900; y += 4)
  for (let x = 0; x < 1440; x += 4) {
    const o = (y * 1440 + x) * 4;
    d0 += Math.abs(a[o] - b[o]) + Math.abs(a[o + 1] - b[o + 1]) + Math.abs(a[o + 2] - b[o + 2]);
    n += 3;
  }
console.log("bg region mean legacy-vs-ours-frame0:", (d0 / n).toFixed(1));
