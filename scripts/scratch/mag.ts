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
const a = await load(D + "bests-legacy.png");
const b = await load(D + "bests.png");
for (const [x, y] of [
  [780, 1090],
  [800, 1100],
  [830, 1110],
  [760, 1120],
] as const) {
  const o = (y * 1440 + x) * 4;
  console.log(x, y, "legacy", a[o], a[o + 1], a[o + 2], "ours", b[o], b[o + 1], b[o + 2]);
}
