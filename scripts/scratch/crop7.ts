import { Renderer } from "@takumi-rs/core";
import { readFileSync, writeFileSync } from "node:fs";
const r = new Renderer();
const D = "C:/Users/Administrator/source/repos/projectkuma/limekuma/limekuma-printer/renderer-sidecar/artifacts/preview/";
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
const x = 540,
  y = 460,
  w = 780,
  h = 180;
const rows = [
  crop(await load(D + "legacy-common-f0.png"), x, y, w, h),
  crop(await load(D + "bests-mismatch.png"), x, y, w, h),
  crop(await load(D + "bests-masked.png"), x, y, w, h),
];
const canvas = new Uint8Array(w * h * 3 * 4);
rows.forEach((row, i) => {
  for (let j = 0; j < h; j++) canvas.set(row.subarray(j * w * 4, (j + 1) * w * 4), (i * h + j) * w * 4);
});
for (let i = 3; i < canvas.length; i += 4) canvas[i] = 255;
const { encodePng } = await import("../../src/apng");
writeFileSync(D + "status-diff.png", encodePng(canvas, w, h * 3));
