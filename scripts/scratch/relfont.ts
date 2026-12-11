import "../template-root";
import { renderer } from "../../src/font-face";
const r = await renderer();
const p = await r.prepare(`<div style="font-family:X;font-size:40px">abc</div>`, {
  css: ['@font-face{font-family:X;src:url("Font/SF-Compact-Rounded-Medium.otf")}'],
  images: {
    sources: [],
    fetch: async (url) => {
      console.log("fetch:", url);
      return new Response(await Bun.file(url).arrayBuffer());
    },
  },
});
console.log("ok", (await r.render(p, { format: "png" })).byteLength);
