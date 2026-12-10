import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const src = readFileSync("C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/maimai/CommonFrame/list.png");
// natural size from IHDR
const W = src.readUInt32BE(16),
  H = src.readUInt32BE(20);
console.log("natural", W, H);
const b = await r.render(`<img src="data:image/png;base64,${src.toString("base64")}" style="width:${W}px;height:${H}px" />`, {
  width: W,
  height: H,
  format: "raw",
});
let x0 = 1e9,
  y0 = 1e9,
  x1 = -1,
  y1 = -1,
  n = 0;
const START = 600;
for (let y = 0; y < H; y++)
  for (let x = START; x < W; x++) {
    const o = (y * W + x) * 4,
      R = b[o],
      G = b[o + 1],
      B = b[o + 2],
      A = b[o + 3];
    if (A > 200 && R < 70 && G < 85 && B < 175 && B - R > 55) {
      n++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
console.log({ n, x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 });
