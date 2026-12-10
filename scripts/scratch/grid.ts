import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const load = async (p: string) =>
  r.render(`<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="width:1440px;height:2560px" />`, {
    width: 1440,
    height: 2560,
    format: "raw",
  });
const a = await load(
  "C:/Users/Administrator/source/repos/projectkuma/limekuma/limekuma-printer/renderer-sidecar/artifacts/preview/list-card-legacy.png",
);
const b = await load(
  "C:/Users/Administrator/source/repos/projectkuma/limekuma/limekuma-printer/renderer-sidecar/artifacts/preview/list.png",
);
const S = 120,
  out: string[] = [];
for (let gy = 0; gy < 2560; gy += S) {
  const row: string[] = [];
  for (let gx = 0; gx < 1440; gx += S) {
    let d = 0,
      n = 0;
    for (let y = gy; y < Math.min(gy + S, 2560); y += 2)
      for (let x = gx; x < Math.min(gx + S, 1440); x += 2) {
        const o = (y * 1440 + x) * 4;
        d += Math.abs(a[o] - b[o]) + Math.abs(a[o + 1] - b[o + 1]) + Math.abs(a[o + 2] - b[o + 2]);
        n += 3;
      }
    row.push(String(Math.round(d / n)).padStart(3));
  }
  out.push(`${String(gy).padStart(4)} ${row.join(" ")}`);
}
console.log(out.join("\n"));
