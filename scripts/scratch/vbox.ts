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
  const box = (x0: number, x1: number) => {
    let y0 = 1e9,
      y1 = -1;
    for (let y = 520; y < 610; y++)
      for (let x = x0; x < x1; x++) {
        const o = (y * 1440 + x) * 4;
        if (b[o] < 130 && b[o + 1] < 130 && b[o + 2] < 180) {
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    return [y0, y1];
  };
  console.log(tag, "digits", box(140, 240), "label", box(241, 270));
}
