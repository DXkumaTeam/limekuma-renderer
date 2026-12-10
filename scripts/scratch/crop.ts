import { Renderer } from "@takumi-rs/core";
import { readFileSync, writeFileSync } from "node:fs";
const r = new Renderer();
const load = async (p: string) =>
  r.render(`<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="width:1440px;height:2560px" />`, {
    width: 1440,
    height: 2560,
    format: "raw",
  });
const crop = (buf: Uint8Array, x: number, y: number, w: number, h: number) => {
  const out = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) out.set(buf.subarray(((y + j) * 1440 + x) * 4, ((y + j) * 1440 + x + w) * 4), j * w * 4);
  return out;
};
const a = crop(
  await load("C:/Users/Administrator/source/repos/projectkuma/limekuma/artifacts/preview/bests-legacy.png"),
  60,
  150,
  980,
  220,
);
const b = crop(await load("artifacts/preview/bests.png"), 60, 150, 980, 220);
const W = 980 * 2 + 8,
  H = 220,
  canvas = new Uint8Array(W * H * 4);
for (let y = 0; y < H; y++) {
  canvas.set(a.subarray(y * 980 * 4, (y + 1) * 980 * 4), y * W * 4);
  canvas.set(b.subarray(y * 980 * 4, (y + 1) * 980 * 4), (y * W + 988) * 4);
}
for (let i = 3; i < canvas.length; i += 4) canvas[i] = 255;
// reuse apng encodePng
const { encodePng } = await import("../../src/apng");
writeFileSync("artifacts/preview/stats-diff.png", encodePng(canvas, W, H));
