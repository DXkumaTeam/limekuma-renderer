/**
 * Animation sampling plan.
 *
 * A page may contain several frame sequences with different frame durations.
 * The sample period is the gcd of all durations so every sequence's frames land
 * on integer sample boundaries; the page cycle is the lcm of the sequence
 * durations so the loop is seamless. fps is capped at 60 and total frames at
 * 300 (falling back to a coarser fps, as decided in the API design).
 */

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;

export interface FramePlan {
  fps: number;
  durationMs: number;
  frames: number;
}

/** `null` when the page has no animation. */
export function framePlan(frameMsValues: number[], totals: number[]): FramePlan | null {
  const values = frameMsValues.filter((value) => value > 0);
  if (values.length === 0 || totals.length === 0) return null;

  const period = values.reduce(gcd);
  const cycle = totals.reduce(lcm);
  const durationMs = Math.min(cycle, 10_000);

  let fps = Math.min(60, Math.max(1, Math.round(1000 / period)));
  let frames = Math.round((durationMs * fps) / 1000);
  if (frames > 300) {
    fps = Math.max(1, Math.floor(300_000 / durationMs));
    frames = Math.round((durationMs * fps) / 1000);
  }
  return { fps, durationMs, frames };
}
