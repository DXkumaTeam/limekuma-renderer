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
for (const tag of ["legacy-common-f0.png", "bests-mismatch.png", "bests-masked.png"]) {
  const b = await load(D + tag);
  let y0 = 1e9,
    y1 = -1,
    x0 = 1e9,
    x1 = -1;
  for (let y = 490; y < 600; y++)
    for (let x = 640; x < 1040; x++) {
      const o = (y * 1440 + x) * 4,
        R = b[o],
        G = b[o + 1],
        B = b[o + 2];
      if (R < 90 && G < 100 && B > 110 && B < 215) {
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
      }
    }
  console.log(tag, { y0, y1, x0, x1 });
}
