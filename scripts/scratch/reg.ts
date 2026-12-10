import { fontNamespaces, resolveFontFiles } from "../../src/assets";
import { renderer } from "../../src/fonts";
console.log("families", fontNamespaces());
for (const f of fontNamespaces())
  console.log(
    f,
    resolveFontFiles(f).map((p) => p.split(/[\\/]/).at(-1)),
  );
const r = await renderer();
const raw: any = await r.render(`<div style="font-family:RobinEbLatin, RobinEbCJK;font-size:20px;color:#000;background:#fff">15000</div>`, {
  width: 200,
  height: 40,
  format: "png",
});
await Bun.write("artifacts/preview/reg.png", raw);
