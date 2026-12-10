import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
import { fontNamespaces, resolveFontFiles } from "../../src/assets";
const r = new Renderer();
for (const family of fontNamespaces()) {
  const name = family.replace(/Font$/, "");
  for (const file of resolveFontFiles(family)) {
    const suffix = /\.otf$/i.test(file) ? "Latin" : /mgenplus/i.test(file) ? "CJK" : /Alibaba/i.test(file) ? "Fallback" : "";
    if (suffix) await r.registerFont({ name: `${name}${suffix}`, data: readFileSync(file) });
  }
}
const html = `<div style="background:#fff;width:600px;height:120px;padding:8px">
<div style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:30px">no stroke: テスト</div>
<div style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:30px;-webkit-text-stroke:1.25px #000;color:#fff">stroke: テスト</div>
<div style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:30px;color:#fff;text-shadow:1px 0 #000">shadow: テスト</div>
</div>`;
await Bun.write("artifacts/preview/stroke.png", await r.render(html, { width: 600, height: 120, format: "png" }));
