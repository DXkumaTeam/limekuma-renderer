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
for (const tag of ["bests-legacy.png", "bests.png"]) {
  const b = await load(D + tag);
  let x0 = 1e9,
    x1 = -1,
    y0 = 1e9,
    y1 = -1;
  for (let y = 40; y < 140; y++)
    for (let x = 205; x < 258; x++) {
      const o = (y * 1440 + x) * 4;
      const R = b[o],
        G = b[o + 1],
        B = b[o + 2];
      if (R > 235 && G > 160 && G < 225 && B < 70) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  console.log(tag, { x0, x1, y0, y1 });
}
