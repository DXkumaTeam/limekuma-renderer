import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
let html = readFileSync("artifacts/preview/list.html", "utf8");
html = html.replace(
  /<\/div>\s*<style>[\s\S]*$/,
  (m) =>
    `<div style="position:absolute;left:120px;top:760px;width:400px;height:80px;background:#ff0;font-size:40px;color:#f00">AFTER</div>${m}`,
);
const png = await r.render(html, { width: 900, height: 900, format: "png" });
await Bun.write("artifacts/preview/after.png", png);
