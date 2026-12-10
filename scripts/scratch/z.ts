import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const uri = `data:image/png;base64,${readFileSync("artifacts/preview/list.png").toString("base64")}`;
const png = await r.render(
  `<div style="position:relative;width:520px;height:220px;overflow:hidden;background:#000"><img src="${uri}" style="position:absolute;left:-380px;top:-150px;width:5760px;height:10240px" /></div>`,
  { width: 520, height: 220, format: "png" },
);
await Bun.write("artifacts/preview/z.png", png);
