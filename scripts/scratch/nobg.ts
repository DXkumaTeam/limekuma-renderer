import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
let html = readFileSync("artifacts/preview/list.html", "utf8");
html = html.replace(/<img class="bg[^>]*>/, "");
const uri = "";
void uri;
const png = await r.render(html, { width: 1440, height: 400, format: "png" });
await Bun.write("artifacts/preview/list-nobg.png", png);
