import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const base = "C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/maimai/Font";
await r.registerFont({ name: "R", data: readFileSync(`${base}/FOT-RodinProN-EB.otf`) });
const html = `<div style="background:#333;color:#fff;width:300px;height:60px;font-size:20px">
<div style="font-family:R, Missing">stack with missing 15000</div>
</div>`;
await Bun.write("artifacts/preview/rob2.png", await r.render(html, { width: 300, height: 60, format: "png" }));
