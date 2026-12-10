/**
 * Frame-sequence timeline builder.
 *
 * Takumi never receives an animated PNG/WebP/GIF. Every animation is a lossless
 * static PNG sequence: N stacked <img>, each opaque during its own slot only,
 * with `step-end` so opacity never interpolates. The renderer is then advanced
 * with `timeMs` (static frame) or sampled by `renderAnimation` (animated file).
 *
 * Verified against @takumi-rs/core 2.22.1: frame mapping is exact and the
 * timeline loops. See docs/research/rendering-engine-section for measurements.
 */

export interface FrameSequence {
  /** Lossless PNG frames as data URIs, in playback order. */
  srcs: string[];
  /** Per-frame duration in milliseconds. */
  frameMs: number;
}

/**
 * Builds the stacked-<img> markup and its keyframes for one frame sequence.
 *
 * The result is absolutely positioned and must sit inside a positioned parent
 * (the slot the sequence fills). Later sequences in the same document use their
 * own namespaced keyframe names, so `namespace` must be unique per sequence.
 */
export function buildFrameSequence(
  seq: FrameSequence,
  name: string,
  blendMode?: "screen",
): { html: string; css: string; durationMs: number } {
  const n = seq.srcs.length;
  if (n === 0) throw new Error(`frame sequence "${name}" has no frames`);

  const blend = blendMode ? `;mix-blend-mode:${blendMode}` : "";
  const slot = 100 / n;
  const frames = seq.srcs
    .map(
      (src, i) =>
        `<img src="${src}" style="position:absolute;inset:0;width:100%;height:100%;animation:${name}-${i} ${n * seq.frameMs}ms step-end infinite${blend}" />`,
    )
    .join("");

  const css = seq.srcs
    .map((_, i) => {
      const on = i === 0 ? "" : `${(i * slot).toFixed(6)}%{opacity:1}`;
      const last = i === n - 1;
      const off = `${((i + 1) * slot).toFixed(6)}%{opacity:${last ? 1 : 0}}`;
      return `@keyframes ${name}-${i}{0%{opacity:${i === 0 ? 1 : 0}}${on}${off}100%{opacity:${last ? 1 : 0}}}`;
    })
    .join("");

  return { html: `<div data-frame-sequence="${name}" style="position:absolute;inset:0">${frames}</div>`, css, durationMs: n * seq.frameMs };
}

/** Concatenates the CSS of several sequences into one stylesheet block. */
export function styleBlock(...parts: string[]): string {
  return `<style>${parts.join("")}</style>`;
}
