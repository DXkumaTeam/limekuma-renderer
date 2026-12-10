/**
 * Lossless APNG -> static frame-sequence exporter.
 *
 * Writes `<out>/<Namespace>/<name>.frames/{manifest.json,0000.png,...}`; the
 * sidecar resolves that layout via FRAMES_ROOT and never sees an APNG.
 *
 *   bun run scripts/export-frames.ts <apng...>              # -> FRAMES_ROOT
 *   bun run scripts/export-frames.ts --all <resourcesRoot>  # every .png there
 */

import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { decodeApng, encodePng } from "../src/apng";
import { framesRoot } from "../src/assets";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outRoot = outIndex === -1 ? framesRoot() : args[outIndex + 1];
if (!outRoot) throw new Error("--out needs a directory");

let inputs = args.filter((a, i) => i !== outIndex && i !== outIndex + 1);

const allIndex = args.indexOf("--all");
if (allIndex !== -1) {
  const root = args[allIndex + 1];
  inputs = inputs.filter((a, i) => i !== allIndex && i !== allIndex + 1);
  for (const namespace of readdirSync(root, { withFileTypes: true })) {
    if (!namespace.isDirectory() || namespace.name.startsWith(".")) continue;
    for (const file of readdirSync(join(root, namespace.name))) {
      if (file.endsWith(".png")) inputs.push(join(root, namespace.name, file));
    }
  }
}

let exported = 0;
let skipped = 0;
const summary: string[] = [];

for (const input of inputs) {
  const namespace = input.split(/[\\/]/).at(-2) ?? "unknown";
  const name = input
    .split(/[\\/]/)
    .at(-1)!
    .replace(/\.png$/i, "");

  const buffer = Buffer.from(await Bun.file(input).arrayBuffer());
  // Static PNGs vastly outnumber animated ones; skip them before decoding.
  if (!buffer.includes("acTL")) {
    skipped++;
    continue;
  }

  let decoded;
  try {
    decoded = decodeApng(buffer);
  } catch (error) {
    skipped++;
    summary.push(`FAILED ${input}: ${error}`);
    continue;
  }

  if (decoded.frames.length < 2) {
    skipped++;
    continue;
  }

  const dir = join(outRoot, namespace, `${name}.frames`);
  mkdirSync(dir, { recursive: true });
  decoded.frames.forEach((frame, i) =>
    writeFileSync(join(dir, `${String(i).padStart(4, "0")}.png`), encodePng(frame.data, decoded.width, decoded.height)),
  );

  const delays = decoded.frames.map((f) => f.delayMs);
  const frameMs = [...delays].sort((a, b) => a - b)[Math.floor(delays.length / 2)] || 40;
  writeFileSync(
    join(dir, "manifest.json"),
    JSON.stringify({ count: decoded.frames.length, frameMs, width: decoded.width, height: decoded.height, plays: decoded.plays }),
  );

  exported++;
  summary.push(
    `${namespace}/${name}: ${decoded.frames.length} frames ${decoded.width}x${decoded.height} @${frameMs}ms plays=${decoded.plays}`,
  );
}

console.log(summary.join("\n"));
console.log(`exported ${exported}, skipped ${skipped}`);
