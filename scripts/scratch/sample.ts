import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const b = await r.render(
  `<img src="data:image/png;base64,${readFileSync("C:/Users/Administrator/source/repos/projectkuma/limekuma/limekuma-printer/renderer-sidecar/artifacts/preview/list.png").toString("base64")}" style="width:1440px;height:2560px" />`,
  { width: 1440, height: 2560, format: "raw" },
);
const hist = new Map<string, number>();
for (let y = 255; y < 275; y++)
  for (let x = 140; x < 1000; x++) {
    const o = (y * 1440 + x) * 4,
      key = `${b[o]},${b[o + 1]},${b[o + 2]}`;
    if (b[o] < 200 || b[o + 1] < 150) hist.set(key, (hist.get(key) ?? 0) + 1);
  }
console.log(JSON.stringify([...hist.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)));
