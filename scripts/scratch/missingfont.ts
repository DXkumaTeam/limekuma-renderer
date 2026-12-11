import "../template-root";
import { renderer } from "../../src/font-face";
const r = await renderer();
for (const throwOnError of [true, false]) {
  try {
    const p = await r.prepare(`<div style="font-family:NoSuch;font-size:40px">abc</div>`, {
      images: { sources: [], fetch: async () => new Response(await Bun.file("C:/nope.ttf").arrayBuffer()), throwOnError },
    });
    const out = await r.render(p, { format: "png" });
    console.log(throwOnError, "ok", out.byteLength);
  } catch (e) {
    console.log(throwOnError, "throw", (e as Error).message.slice(0, 120));
  }
}
