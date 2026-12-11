import { readFileSync } from "node:fs";
import { renderer } from "../../src/font-face";
const r = await renderer();
const html = readFileSync("artifacts/preview/list.html", "utf8");
const noStroke = html.replaceAll("-webkit-text-stroke:1px #000", "");
await Bun.write("artifacts/preview/rt-nostroke.png", await r.render(noStroke, { width: 400, height: 160, format: "png" }));
