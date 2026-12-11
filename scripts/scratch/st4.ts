import { readFileSync } from "node:fs";
import { renderer } from "../../src/font-face";
const r = await renderer();
const bg = `data:image/png;base64,${readFileSync("C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/maimai/List/background.png").toString("base64")}`;
const html = `<div style="position:relative;width:600px;height:300px;overflow:hidden">
<img src="${bg}" style="position:absolute;inset:0;width:600px;height:300px" />
<div style="position:absolute;left:76px;top:49px">
  <div style="position:absolute;left:158px;top:54px;transform:translateX(-50%);max-width:248px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:15px;color:#FFF;-webkit-text-stroke:1.25px #000">テストプレイヤー</div>
</div>
</div>`;
await Bun.write("artifacts/preview/st4.png", await r.render(html, { width: 600, height: 300, format: "png" }));
