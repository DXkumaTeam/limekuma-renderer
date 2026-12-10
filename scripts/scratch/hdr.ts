import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const html = readFileSync("artifacts/preview/list.html", "utf8");
const png = await r.render(html, { width: 1440, height: 2560, format: "png" });
await Bun.write("artifacts/preview/list-raw.png", png);
const uri = `data:image/png;base64,${png.toString("base64")}`;
const crop = await r.render(
  `<div style="position:relative;width:960px;height:520px;overflow:hidden"><img src="${uri}" style="position:absolute;left:0;top:0;width:1440px;height:2560px" /></div>`,
  { width: 960, height: 520, format: "png" },
);
await Bun.write("artifacts/preview/list-hdr.png", crop);
