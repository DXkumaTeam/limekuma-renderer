import { readFileSync } from "node:fs";
import { Renderer } from "@takumi-rs/core";

const r = new Renderer();
const raw = async (p: string) => r.render(`<img src="data:image/png;base64,${readFileSync(p).toString("base64")}" />`, { format: "raw" });

const [a, b] = [await raw(process.argv[2]), await raw(process.argv[3])];
if (a.length !== b.length) {
  console.log(`size differs: ${a.length} vs ${b.length}`);
} else {
  let max = 0;
  let count = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i] - b[i]);
    if (d > 0) count++;
    if (d > max) max = d;
  }
  console.log(`bytes ${a.length}, max ${max}, differing channels ${count}`);
}
