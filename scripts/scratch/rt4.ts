import { readFileSync } from "node:fs";
import { renderer } from "../../src/font-face";
const r = await renderer();
const html = readFileSync("artifacts/preview/list.html", "utf8");
const start = html.indexOf('<div class="abs svelte-ques0n" style="left:256px;top:35px');
const end = html.indexOf('<div class="abs svelte-ques0n" style="left:234px');
const block = html.slice(start, end);
await Bun.write(
  "artifacts/preview/rt-block.png",
  await r.render(`<div style="position:relative;background:#446;width:420px;height:120px">${block}</div>`, {
    width: 420,
    height: 120,
    format: "png",
  }),
);
console.log(block.slice(0, 200));
