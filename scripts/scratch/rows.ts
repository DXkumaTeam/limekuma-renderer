import { Renderer } from "@takumi-rs/core";
import { readFileSync } from "node:fs";
const r = new Renderer();
const load = async (p: string) =>
  r.render(`<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" style="width:1440px;height:2560px" />`, {
    width: 1440,
    height: 2560,
    format: "raw",
  });
// dark navy stats text #354AA4: R~53 G~74 B~164
for (const [tag, p] of [
  ["legacy", "C:/Users/Administrator/source/repos/projectkuma/limekuma/resources/list-card.png"],
  ["ours", "artifacts/preview/list.png"],
] as const) {
  const b = await load(p);
  const rows: string[] = [];
  for (let y = 180; y < 420; y++) {
    let n = 0;
    for (let x = 140; x < 1000; x++) {
      const o = (y * 1440 + x) * 4,
        R = b[o],
        G = b[o + 1],
        B = b[o + 2];
      if (Math.abs(R - 53) < 45 && Math.abs(G - 74) < 45 && Math.abs(B - 164) < 45) n++;
    }
    if (n > 15) rows.push(`${y}:${n}`);
  }
  console.log(tag, rows.join(" "));
}
