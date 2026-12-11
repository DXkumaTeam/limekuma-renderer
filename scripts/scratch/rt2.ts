import { readFileSync } from "node:fs";
import { renderer } from "../../src/font-face";
const r = await renderer();
const html = readFileSync("artifacts/preview/list.html", "utf8");
const noStyle = html.replace(/<style>[\s\S]*?<\/style>/g, "");
await Bun.write("artifacts/preview/rt-nostyle.png", await r.render(noStyle, { width: 400, height: 160, format: "png" }));
const onlyRating = `<div style="background:#fff;font-size:16px;font-family:RobinEbLatin, RobinEbCJK">15000</div>`;
await Bun.write("artifacts/preview/rt-min.png", await r.render(onlyRating, { width: 200, height: 40, format: "png" }));
