import { Renderer } from "@takumi-rs/core";
import { readFileSync, writeFileSync } from "node:fs";
const r = new Renderer();
const b = await r.render(
  `<img src="data:image/png;base64,${readFileSync("C:/Users/Administrator/source/repos/projectkuma/limekuma/limekuma-printer/renderer-sidecar/artifacts/preview/list.png").toString("base64")}" style="width:1440px;height:2560px" />`,
  { width: 1440, height: 2560, format: "raw" },
);
const W = 900,
  H = 120,
  out = new Uint8Array(W * H * 4);
for (let j = 0; j < H; j++) out.set(b.subarray(((240 + j) * 1440 + 140) * 4, ((240 + j) * 1440 + 140 + W) * 4), j * W * 4);
for (let i = 3; i < out.length; i += 4) out[i] = 255;
const { encodePng } = await import("../../src/apng");
writeFileSync(
  "C:/Users/Administrator/source/repos/projectkuma/limekuma/limekuma-printer/renderer-sidecar/artifacts/preview/statrow.png",
  encodePng(out, W, H),
);
