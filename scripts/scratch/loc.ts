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
for (let y = 940; y < 1100; y += 20) {
  const row: string[] = [];
  for (let x = 700; x < 860; x += 20) {
    let d = 0;
    for (let j = 0; j < 20; j++)
      for (let i = 0; i < 20; i++) {
        const o = ((y + j) * 1440 + x + i) * 4;
        d += Math.abs(a[o] - b[o]) + Math.abs(a[o + 1] - b[o + 1]) + Math.abs(a[o + 2] - b[o + 2]);
      }
    row.push(String(Math.round(d / 1200)).padStart(3));
  }
  console.log(String(y).padStart(4), row.join(" "));
}
