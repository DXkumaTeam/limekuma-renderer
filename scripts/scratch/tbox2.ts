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
for (const tag of ["legacy-best-f0.png", "bests.png"]) {
  const b = await load(D + tag);
  let x0 = 1e9,
    x1 = -1,
    y0 = 1e9,
    y1 = -1;
  for (let y = 690; y < 780; y++)
    for (let x = 480; x < 960; x++) {
      const o = (y * 1440 + x) * 4,
        R = b[o],
        G = b[o + 1],
        B = b[o + 2];
      if (R < 60 && G > 70 && G < 140 && B > 60 && B < 140) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  console.log(tag, { x0, x1, y0, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 });
}
