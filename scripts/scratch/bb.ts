import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
for (const p of ["C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/list-card.png", "artifacts/preview/list.png"]) {
  const raw = await r.render(
    `<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="width:1440px;height:2560px" />`,
    { width: 1440, height: 2560, format: "raw" },
  );
  let y0 = 1e9,
    y1 = -1,
    x0 = 1e9,
    x1 = -1;
  for (let y = 150; y < 420; y++)
    for (let x = 150; x < 1000; x++) {
      const o = (y * 1440 + x) * 4;
      if (Math.abs(raw[o] - 0x35) < 30 && Math.abs(raw[o + 1] - 0x4a) < 30 && Math.abs(raw[o + 2] - 0xa4) < 40) {
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
      }
    }
  console.log(p.split("/").at(-1), { x0, x1, y0, y1 });
}
