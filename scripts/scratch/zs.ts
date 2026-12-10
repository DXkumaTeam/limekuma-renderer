import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
let html = readFileSync("artifacts/preview/list.html", "utf8").replaceAll("-webkit-text-stroke:1px #000", "");
const png = await r.render(html, { width: 1440, height: 2560, format: "png" });
const uri = `data:image/png;base64,${png.toString("base64")}`;
const crop = await r.render(
  `<div style="position:relative;width:480px;height:160px;overflow:hidden;background:#000"><img src="${uri}" style="position:absolute;left:${-240 * 4}px;top:${-70 * 4}px;width:${1440 * 4}px;height:${2560 * 4}px" /></div>`,
  { width: 480, height: 160, format: "png" },
);
await Bun.write("artifacts/preview/zs.png", crop);
