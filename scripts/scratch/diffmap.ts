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
const x = 690,
  y = 930,
  w = 400,
  h = 140;
const a = await load(D + "bests-legacy.png");
const b = await load(D + "bests.png");
const out = new Uint8Array(w * h * 4);
for (let j = 0; j < h; j++)
  for (let i = 0; i < w; i++) {
    const o = ((y + j) * 1440 + x + i) * 4,
      d = (j * w + i) * 4;
    const v = Math.min(255, Math.abs(a[o] - b[o]) * 3 + Math.abs(a[o + 1] - b[o + 1]) * 3 + Math.abs(a[o + 2] - b[o + 2]) * 3);
    out[d] = v;
    out[d + 1] = v;
    out[d + 2] = v;
    out[d + 3] = 255;
  }
const { encodePng } = await import("../../src/apng");
writeFileSync(D + "card6-diffonly.png", encodePng(out, w, h));
