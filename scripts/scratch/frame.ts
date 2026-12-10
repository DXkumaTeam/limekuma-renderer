import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const load = async (p: string) =>
  r.render(`<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="width:1440px;height:2560px" />`, {
    width: 1440,
    height: 2560,
    format: "raw",
  });
const px = (b: Uint8Array, x: number, y: number) => {
  const o = (y * 1440 + x) * 4;
  return [b[o], b[o + 1], b[o + 2]];
};
// background is light (#cfeaf7 / pastel). A pixel "on art" if notably darker or saturated.
const onArt = (R: number, G: number, B: number) =>
  !(R > 180 && G > 200 && B > 200) && !(Math.abs(R - G) < 25 && Math.abs(G - B) < 25 && R > 150);
for (const [tag, p] of [
  ["legacy", "C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/list-card.png"],
  ["ours", "artifacts/preview/list.png"],
] as const) {
  const b = await load(p);
  let left = -1,
    right = -1,
    top = 1e9,
    bottom = -1;
  for (let y = 150; y < 480; y++)
    for (let x = 250; x < 1200; x++) {
      const [R, G, B] = px(b, x, y);
      if (onArt(R, G, B)) {
        if (left < 0 || x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  // frame right edge: rightmost art pixel in row y=300
  let edge = -1;
  for (let x = 1200; x > 800; x--) {
    const [R, G, B] = px(b, x, 300);
    if (onArt(R, G, B)) {
      edge = x;
      break;
    }
  }
  console.log(tag, { left, right, top, bottom, artW: right - left + 1, artH: bottom - top + 1, edgeAtY300: edge });
}
