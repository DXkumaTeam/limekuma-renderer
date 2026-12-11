import "../template-root";
import { renderHtml } from "../../src/font-face";
const png = await renderHtml(
  `<div style="font-family:ScRegularCJK;font-size:80px">谱师 譜師</div><div style="font-family:ScBoldCJK;font-size:80px">谱师 譜師</div>`,
  [],
  { width: 800, height: 200, format: "png" },
);
await Bun.write("artifacts/preview/fonttest2.png", png);
console.log("ok", png.byteLength);
