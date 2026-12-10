/**
 * Minimal APNG decoder + PNG encoder.
 *
 * Takumi cannot take animated PNGs (decode-pixel hard limit) and no local tool
 * (sharp/libvips, ImageMagick, ffmpeg, Pillow) decodes APNG frames, so the
 * lossless export step does it here: parse acTL/fcTL/fdAT, unfilter each
 * scanline, composite with the frame's blend/dispose ops, re-encode every
 * canvas as a plain RGBA PNG.
 *
 * Only 8-bit RGBA is supported; anything else is rejected loudly rather than
 * silently degraded.
 */

import { deflateSync, inflateSync } from "node:zlib";

export interface DecodedFrame {
  /** RGBA pixels, canvas-sized. */
  data: Uint8Array;
  /** Frame duration in milliseconds. */
  delayMs: number;
}

interface FrameControl {
  width: number;
  height: number;
  x: number;
  y: number;
  delayMs: number;
  dispose: 0 | 1 | 2;
  blend: 0 | 1;
  data: Uint8Array;
}

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function readChunks(png: Buffer): { type: string; body: Buffer }[] {
  if (!png.subarray(0, 8).equals(SIGNATURE)) throw new Error("not a PNG");
  const chunks: { type: string; body: Buffer }[] = [];
  let at = 8;
  while (at + 8 <= png.length) {
    const length = png.readUInt32BE(at);
    const type = png.toString("latin1", at + 4, at + 8);
    chunks.push({ type, body: png.subarray(at + 8, at + 8 + length) });
    at += 12 + length;
  }
  return chunks;
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

/** Reverses the per-scanline PNG filter, operating on a `bpp`-byte pixel. */
function unfilter(raw: Uint8Array, width: number, height: number, bpp = 4): Uint8Array {
  const stride = width * bpp;
  const out = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const row = y * stride;
    const prev = row - stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[row + x - bpp] : 0;
      const b = y > 0 ? out[prev + x] : 0;
      const c = x >= bpp && y > 0 ? out[prev + x - bpp] : 0;
      let value = src[x];
      if (filter === 1) value += a;
      else if (filter === 2) value += b;
      else if (filter === 3) value += (a + b) >> 1;
      else if (filter === 4) value += paeth(a, b, c);
      else if (filter !== 0) throw new Error(`bad PNG filter type ${filter}`);
      out[row + x] = value;
    }
  }
  return out;
}

/**
 * Decodes an APNG into fully composited RGBA canvases.
 * @returns every frame plus the canvas size and declared play count.
 */
export function decodeApng(png: Buffer): { width: number; height: number; plays: number; frames: DecodedFrame[] } {
  const chunks = readChunks(png);

  const ihdr = chunks.find((c) => c.type === "IHDR");
  if (!ihdr) throw new Error("missing IHDR");
  const width = ihdr.body.readUInt32BE(0);
  const height = ihdr.body.readUInt32BE(4);
  const [depth, colorType, , , interlace] = ihdr.body.subarray(8, 13);
  if (depth !== 8 || colorType !== 6) throw new Error(`unsupported PNG (depth ${depth}, color ${colorType})`);
  if (interlace) throw new Error("interlaced PNG unsupported");

  const actl = chunks.find((c) => c.type === "acTL");
  if (!actl) throw new Error("no acTL: static PNG, nothing to export");
  const declared = actl.body.readUInt32BE(0);
  const plays = actl.body.readUInt32BE(4);

  const controls: FrameControl[] = [];
  const pending: Buffer[][] = [];
  let firstIsAnimated = false;
  for (const chunk of chunks) {
    if (chunk.type === "fcTL") {
      const b = chunk.body;
      const delayNum = b.readUInt16BE(20);
      const delayDen = b.readUInt16BE(22) || 100;
      controls.push({
        width: b.readUInt32BE(4),
        height: b.readUInt32BE(8),
        x: b.readUInt32BE(12),
        y: b.readUInt32BE(16),
        delayMs: Math.round((delayNum / delayDen) * 1000),
        dispose: b[24] as 0 | 1 | 2,
        blend: b[25] as 0 | 1,
        data: new Uint8Array(),
      });
      if (controls.length === 1 && !chunks.some((c) => c.type === "IDAT" && false)) firstIsAnimated = true;
    } else if (chunk.type === "IDAT") {
      const index = controls.length - 1;
      if (index < 0) throw new Error("IDAT before any fcTL");
      pending[index] ??= [];
      pending[index].push(chunk.body);
    } else if (chunk.type === "fdAT") {
      const index = controls.length - 1;
      if (index < 0) throw new Error("fdAT before any fcTL");
      pending[index] ??= [];
      pending[index].push(chunk.body.subarray(4));
    }
  }
  void firstIsAnimated;

  const canvas = new Uint8Array(width * height * 4);
  const frames: DecodedFrame[] = [];
  let previous: Uint8Array | null = null;

  for (let i = 0; i < controls.length; i++) {
    const fc = controls[i];
    const raw = inflateSync(Buffer.concat(pending[i] ?? []));
    const pixels = unfilter(raw, fc.width, fc.height);

    previous = fc.dispose === 2 ? canvas.slice() : null;

    for (let y = 0; y < fc.height; y++) {
      for (let x = 0; x < fc.width; x++) {
        const src = (y * fc.width + x) * 4;
        const dst = ((fc.y + y) * width + fc.x + x) * 4;
        if (fc.blend === 0) {
          canvas.set(pixels.subarray(src, src + 4), dst);
        } else {
          // Straight-alpha source OVER straight-alpha destination. The
          // premultiplied result is divided back by the output alpha so a
          // source over a transparent canvas keeps its own colour.
          const aS = pixels[src + 3] / 255;
          if (aS === 0) {
            // A transparent source neither adds colour nor revives a pixel the
            // destination left fully transparent.
            if (canvas[dst + 3] === 0) canvas.fill(0, dst, dst + 4);
            continue;
          }
          const aD = canvas[dst + 3] / 255;
          const aOut = aS + aD * (1 - aS);
          const alpha = Math.round(aOut * 255);
          if (alpha === 0) {
            canvas.fill(0, dst, dst + 4);
            continue;
          }
          for (let c = 0; c < 3; c++) canvas[dst + c] = Math.round((pixels[src + c] * aS + canvas[dst + c] * aD * (1 - aS)) / aOut);
          canvas[dst + 3] = alpha;
        }
      }
    }

    frames.push({ data: canvas.slice(), delayMs: fc.delayMs });

    if (fc.dispose === 1) {
      for (let y = 0; y < fc.height; y++) canvas.fill(0, ((fc.y + y) * width + fc.x) * 4, ((fc.y + y) * width + fc.x + fc.width) * 4);
    } else if (fc.dispose === 2 && previous) {
      canvas.set(previous);
    }
  }

  if (frames.length !== declared) console.warn(`acTL declares ${declared} frames, decoded ${frames.length}`);
  return { width, height, plays, frames };
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, body: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(type, 4, "latin1");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0);
  return Buffer.concat([head, body, crc]);
}

/** Encodes RGBA pixels as a plain PNG (filter 0, no interlacing). */
export function encodePng(data: Uint8Array, width: number, height: number): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(data.buffer, data.byteOffset + y * stride, stride).copy(raw, y * (stride + 1) + 1);
  }
  return Buffer.concat([
    SIGNATURE,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
