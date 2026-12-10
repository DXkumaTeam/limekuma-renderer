import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
let html = readFileSync("artifacts/preview/list.html", "utf8").replace(/<img[^>]*>/g, "");
const n = await r.render(html, { width: 900, height: 900, format: "png" });
await Bun.write("artifacts/preview/noimg2.png", n);
