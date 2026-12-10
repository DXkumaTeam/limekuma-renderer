import { readFileSync } from "node:fs";
const d = readFileSync(
  "C:/Users/Administrator/source/repos/projectkuma/limekuma/limekuma-printer/renderer-sidecar/artifacts/preview/bests.gif",
);
const W = d.readUInt16LE(6),
  H = d.readUInt16LE(8),
  flags = d[10];
const gct = flags & 0x80 ? 3 * (1 << ((flags & 7) + 1)) : 0;
console.log("header", d.toString("latin1", 0, 6), "dims", W, H);
let at = 13 + gct,
  frames = 0,
  delayTotal = 0,
  netscape = false;
while (at < d.length) {
  const marker = d[at];
  if (marker === 0x21) {
    const label = d[at + 1];
    if (label === 0xff) netscape = d.toString("latin1", at + 3, at + 14) === "NETSCAPE2.0";
    if (label === 0xf9) {
      delayTotal += d.readUInt16LE(at + 4);
      frames++;
    }
    let p = at + 2;
    if (label === 0xff || label === 0xf9) p = at + 2 + d[at + 2] + 1;
    // skip sub-blocks
    while (d[p] !== 0) p += d[p] + 1;
    at = p + 1;
  } else if (marker === 0x2c) {
    const lf = d[at + 9];
    const lct = lf & 0x80 ? 3 * (1 << ((lf & 7) + 1)) : 0;
    let p = at + 10 + lct;
    p++; // LZW min code size
    while (d[p] !== 0) p += d[p] + 1;
    at = p + 1;
  } else break;
}
console.log({ frames, seconds: (delayTotal / 100).toFixed(2), netscape, sizeMB: (d.length / 1048576).toFixed(1) });
