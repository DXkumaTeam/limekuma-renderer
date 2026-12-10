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
const base = "font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:15px;color:#fff;-webkit-text-stroke:1.25px #000;white-space:nowrap";
const html = `<div style="position:relative;background:#334;width:400px;height:120px;padding:10px">
<div style="position:absolute;left:200px;top:10px;transform:translateX(-50%);${base}">D transform テスト</div>
<div style="position:absolute;left:200px;top:50px;transform:translateX(-50%);font-family:HeavyLatin;font-size:15px;color:#fff;white-space:nowrap">E latin-only テスト</div>
<div style="position:absolute;left:20px;top:90px;${base}">F plain テスト</div>
</div>`;
await Bun.write("artifacts/preview/st3.png", await r.render(html, { width: 400, height: 120, format: "png" }));
