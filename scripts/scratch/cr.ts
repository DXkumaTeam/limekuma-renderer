import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const uri = `data:image/png;base64,${readFileSync("artifacts/preview/list.png").toString("base64")}`;
const png = await r.render(
  `<div style="position:relative;width:700px;height:200px;overflow:hidden"><img src="${uri}" style="position:absolute;left:-100px;top:-780px;width:1440px;height:2560px" /></div>`,
  { width: 700, height: 200, format: "png" },
);
await Bun.write("artifacts/preview/list-pageno.png", png);
