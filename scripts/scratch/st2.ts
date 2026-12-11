import { renderer } from "../../src/font-face";
const r = await renderer();
const html = `<div style="background:#334;width:400px;height:80px;padding:10px">
<div style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:15px;color:#fff;-webkit-text-stroke:1.25px #000">A テストプレイヤー</div>
<div style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:15px;color:#fff">B テストプレイヤー</div>
<div style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:15px;color:#fff;max-width:248px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center">C テストプレイヤー</div>
</div>`;
await Bun.write("artifacts/preview/st2.png", await r.render(html, { width: 400, height: 80, format: "png" }));
