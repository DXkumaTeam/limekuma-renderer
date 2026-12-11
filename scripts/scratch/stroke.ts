import { renderer } from "../../src/font-face";
const r = await renderer();
const html = `<div style="background:#fff;width:600px;height:120px;padding:8px">
<div style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:30px">no stroke: テスト</div>
<div style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:30px;-webkit-text-stroke:1.25px #000;color:#fff">stroke: テスト</div>
<div style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:30px;color:#fff;text-shadow:1px 0 #000">shadow: テスト</div>
</div>`;
await Bun.write("artifacts/preview/stroke.png", await r.render(html, { width: 600, height: 120, format: "png" }));
