import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const base = "C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/maimai/Font";
await r.registerFont({ name: "R", data: readFileSync(`${base}/FOT-RodinProN-EB.otf`) });
const html = `<div style="background:#333;color:#fff;width:300px;height:80px;font-size:20px">
<div style="font-family:R">plain 15000</div>
<div style="font-family:R;-webkit-text-stroke:1px #000">stroke 15000</div>
</div>`;
await Bun.write("artifacts/preview/rob.png", await r.render(html, { width: 300, height: 80, format: "png" }));
