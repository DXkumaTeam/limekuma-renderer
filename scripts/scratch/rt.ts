import { readFileSync } from "node:fs";
import { renderer } from "../../src/font-face";
const r = await renderer();
let html = readFileSync("artifacts/preview/list.html", "utf8");
const variants: Array<[string, string]> = [
  ["orig", html],
  ["latinOnly", html.replaceAll("font-family:RobinEbLatin, RobinEbCJK", "font-family:RobinEbLatin")],
  ["heavyStack", html.replaceAll("font-family:RobinEbLatin, RobinEbCJK", "font-family:HeavyLatin, HeavyCJK")],
];
for (const [name, h] of variants) {
  const png = await r.render(h, { width: 400, height: 160, format: "png" });
  await Bun.write(`artifacts/preview/rt-${name}.png`, png);
}
