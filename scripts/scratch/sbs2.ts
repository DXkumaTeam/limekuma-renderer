import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const rows: string[] = [];
for (const p of ["C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/list-card.png", "artifacts/preview/list.png"]) {
  rows.push(
    `<div style="position:relative;width:1000px;height:560px;overflow:hidden"><img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="position:absolute;left:0;top:0;width:1440px;height:2560px" /></div>`,
  );
}
await Bun.write(
  "artifacts/preview/sbs2.png",
  await r.render(`<div style="display:flex;flex-direction:column;gap:6px;background:#000">${rows.join("")}</div>`, {
    width: 1000,
    height: 1126,
    format: "png",
  }),
);
