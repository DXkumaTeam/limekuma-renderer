import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const load = async (p: string) =>
  r.render(`<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="width:1440px;height:2560px" />`, {
    width: 1440,
    height: 2560,
    format: "raw",
  });
// find the SSS+ icon: strongly saturated dark-blue pixels in y 150..260, x 60..1000
for (const [tag, p] of [
  ["legacy", "C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/list-card.png"],
  ["ours", "artifacts/preview/list.png"],
] as const) {
  const b = await load(p);
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1,
    y1 = -1;
  for (let y = 150; y < 270; y++)
    for (let x = 60; x < 1000; x++) {
      const o = (y * 1440 + x) * 4,
        R = b[o],
        G = b[o + 1],
        B = b[o + 2];
      if (B > 150 && B - R > 90 && B - G > 60) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  console.log(tag, { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 });
}
