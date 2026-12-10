/**
 * End-to-end self-test for the frame-sequence asset path.
 *
 * Builds a throwaway Resources tree, resolves it through assets.ts, renders the
 * timeline through frames.ts and checks that slot N shows frame N. Run:
 *   bun run scripts/selftest.ts
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Renderer } from "@takumi-rs/core";

import { resolveFrameSequence } from "../src/assets";
import { buildFrameSequence, styleBlock } from "../src/frames";

const N = 12;
const W = 240;
const H = 160;
const FRAME_MS = 40;
const NS = "RecordMax";
const KEY = "animation";

const root = mkdtempSync(join(tmpdir(), "limekuma-frames-"));
process.env.RESOURCES_ROOT = root;
process.env.FRAMES_ROOT = join(root, "frames");
writeFileSync(
  join(root, "Resources.xml"),
  `<Resources><Path namespace="RecordMax" rule="{key}.png">./Resources/RecordMax/</Path></Resources>`,
);

const dir = join(root, "frames", "RecordMax", `${KEY}.frames`);
mkdirSync(dir, { recursive: true });

const r = new Renderer();
for (let i = 0; i < N; i++) {
  const png = await r.render(
    `<div style="position:relative;width:${W}px;height:${H}px;background:#101010"><div style="position:absolute;left:${i * 18}px;top:0;width:12px;height:${H}px;background:#fff"></div></div>`,
    { width: W, height: H, format: "png" },
  );
  writeFileSync(join(dir, `${String(i).padStart(4, "0")}.png`), png);
}
writeFileSync(join(dir, "manifest.json"), JSON.stringify({ count: N, frameMs: FRAME_MS }));

const seq = resolveFrameSequence(NS, KEY);
if (!seq) throw new Error("resolveFrameSequence returned null");
console.log(`resolved ${seq.srcs.length} frames @ ${seq.frameMs}ms`);

const built = buildFrameSequence(seq, "maxbg");
const page = `<div style="position:relative;width:${W}px;height:${H}px">${built.html}</div>${styleBlock(built.css)}`;

let failures = 0;
for (let i = 0; i < N; i++) {
  const raw = await r.render(page, { width: W, height: H, format: "raw", timeMs: Math.floor(i * FRAME_MS + FRAME_MS / 2) });
  const row = Math.floor(H / 2) * W * 4;
  let marker = -1;
  for (let x = 0; x < W; x++) {
    if (raw[row + x * 4] > 240 && raw[row + x * 4 + 1] > 240 && raw[row + x * 4 + 2] > 240) {
      marker = x;
      break;
    }
  }
  const ok = marker === i * 18;
  if (!ok) failures++;
  console.log(`frame ${String(i).padStart(2)} t=${i * FRAME_MS + FRAME_MS / 2} marker=${marker} want=${i * 18} ${ok ? "ok" : "FAIL"}`);
}

const gif = await r.renderAnimation({
  scenes: [{ node: page, durationMs: built.durationMs }],
  width: W,
  height: H,
  format: "gif",
  fps: Math.round(1000 / FRAME_MS),
});
console.log(`gif ${gif.byteLength}B, duration ${built.durationMs}ms, failures ${failures}`);
if (failures > 0) process.exit(1);
