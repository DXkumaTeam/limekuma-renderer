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
for (const tag of ["bests-legacy.png", "bests.png"]) {
  const b = await load(D + tag);
  const runs: string[] = [];
  let start = -1;
  for (let x = 100; x < 600; x++) {
    let dark = false;
    for (let y = 535; y < 590; y++) {
      const o = (y * 1440 + x) * 4;
      if (b[o] < 130 && b[o + 1] < 130 && b[o + 2] < 180) {
        dark = true;
        break;
      }
    }
    if (dark && start < 0) start = x;
    if (!dark && start >= 0) {
      runs.push(`${start}-${x - 1}`);
      start = -1;
    }
  }
  console.log(tag, runs.join(" "));
}
