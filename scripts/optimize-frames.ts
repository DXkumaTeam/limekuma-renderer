/**
 * Shrinks exported frame sequences in place with ffmpeg.
 *
 * Frames are lossless PNG sequences; oversized backgrounds waste decode time
 * and disk. A frame wider than `--max-width` (default 1080) is Lanczos-scaled
 * down, then every frame is recompressed at maximum zlib effort. Alpha is kept
 * (masks need it); only images above the width limit change dimensions.
 *
 *   bun run scripts/optimize-frames.ts                 # FRAMES_ROOT, 1080px
 *   bun run scripts/optimize-frames.ts --root <dir> --max-width 720
 *   bun run scripts/optimize-frames.ts --dry
 */

import { readdirSync, renameSync, statSync } from "node:fs";
import { join } from "node:path";

import { framesRoot, imageSize } from "../src/assets";

const args = process.argv.slice(2);
const value = (name: string, fallback: string): string => {
  const at = args.indexOf(name);
  return at === -1 ? fallback : (args[at + 1] ?? fallback);
};
const root = value("--root", framesRoot());
const maxWidth = Number(value("--max-width", "1080"));
const dry = args.includes("--dry");

let scaled = 0;
let recompressed = 0;
let before = 0;
let after = 0;

for (const namespace of readdirSync(root, { withFileTypes: true })) {
  if (!namespace.isDirectory()) continue;
  for (const key of readdirSync(join(root, namespace.name), { withFileTypes: true })) {
    if (!key.isDirectory()) continue;
    const dir = join(root, namespace.name, key.name);
    for (const file of readdirSync(dir)) {
      if (!file.endsWith(".png")) continue;
      const path = join(dir, file);
      const source = await Bun.file(path).bytes();
      const { width } = imageSize(source);
      const scale = width > maxWidth ? `scale='min(iw,${maxWidth})':-1:flags=lanczos,` : "";
      const vf = `${scale}format=rgba`;
      const tmp = `${path}.opt.png`;
      if (dry) {
        console.log(`${scale ? "scale+recompress" : "recompress"} ${path} (${width}px)`);
        continue;
      }
      await Bun.$`ffmpeg -y -loglevel error -i ${path} -vf ${vf} -compression_level 9 -pix_fmt rgba ${tmp}`.quiet();
      const out = statSync(tmp).size;
      before += source.byteLength;
      after += out;
      if (scale) scaled++;
      else recompressed++;
      renameSync(tmp, path);
    }
  }
}

console.log(
  dry
    ? "dry run"
    : `scaled ${scaled}, recompressed ${recompressed}, ${(before / 1048576).toFixed(1)}MB -> ${(after / 1048576).toFixed(1)}MB`,
);
