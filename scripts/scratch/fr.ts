import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
for (const p of ["C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/list-card.png", "artifacts/preview/list.png"]) {
  const raw = await r.render(
    `<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="width:1440px;height:2560px" />`,
    { width: 1440, height: 2560, format: "raw" },
  );
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < 700; y++)
    for (let x = 0; x < 1440; x++) {
      const o = (y * 1440 + x) * 4;
      const [rr, gg, bb] = [raw[o], raw[o + 1], raw[o + 2]];
      if (rr < 90 && gg < 110 && bb > 150) {
        if (x < x0) x0 = x;
        if (y < y0) y0 = y;
        if (x > x1) x1 = x;
        if (y > y1) y1 = y;
      }
    }
  console.log(p.split("/").at(-1), { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 });
}
