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
const W = 320,
  H = 90;
const a = crop(await load(D + "bests-legacy.png"), 130, 515, W, H);
const b = crop(await load(D + "bests.png"), 130, 515, W, H);
const canvas = new Uint8Array(W * H * 2 * 4);
for (let y = 0; y < H; y++) {
  canvas.set(a.subarray(y * W * 4, (y + 1) * W * 4), y * W * 4);
  canvas.set(b.subarray(y * W * 4, (y + 1) * W * 4), (y + H) * W * 4);
}
for (let i = 3; i < canvas.length; i += 4) canvas[i] = 255;
const big = new Uint8Array(W * 3 * H * 2 * 3 * 4);
const BW = W * 3,
  BH = H * 2 * 3;
for (let y = 0; y < BH; y++)
  for (let x = 0; x < BW; x++) {
    const so = (Math.floor(y / 3) * W + Math.floor(x / 3)) * 4,
      dof = (y * BW + x) * 4;
    big[dof] = canvas[so];
    big[dof + 1] = canvas[so + 1];
    big[dof + 2] = canvas[so + 2];
    big[dof + 3] = 255;
  }
const { encodePng } = await import("../../src/apng");
writeFileSync(D + "rating-zoom.png", encodePng(big, BW, BH));
