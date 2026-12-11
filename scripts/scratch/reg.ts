import { renderer } from "../../src/font-face";
const r = await renderer();
const raw: any = await r.render(`<div style="font-family:RobinEbLatin, RobinEbCJK;font-size:20px;color:#000;background:#fff">15000</div>`, {
  width: 200,
  height: 40,
  format: "png",
});
await Bun.write("artifacts/preview/reg.png", raw);
