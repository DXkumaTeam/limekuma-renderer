/**
 * Exact rational arithmetic for the theory sheet, mirroring the bot's
 * Python `Fraction` formatting helpers.
 *
 * Rendering percentages must not drift through binary floats: the table is a
 * pure function of the note counts and the original stacks truncate at fixed
 * digit counts, so every step here stays in `bigint` fractions.
 */

export interface Fraction {
  n: bigint;
  d: bigint;
}

function gcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
}

export function frac(numerator: bigint | number, denominator: bigint | number = 1n): Fraction {
  let n = BigInt(numerator);
  let d = BigInt(denominator);
  if (d === 0n) throw new Error("zero denominator");
  if (d < 0n) [n, d] = [-n, -d];
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

/** `Fraction(str(value))` for the decimal strings the bot passes. */
export function parseFraction(value: number | string): Fraction {
  const text = String(value);
  const match = /^(-)?(\d+)(?:\.(\d+))?$/.exec(text);
  if (!match) throw new Error(`bad decimal "${text}"`);
  const digits = match[3] ?? "";
  const scale = 10n ** BigInt(digits.length);
  const n = BigInt(match[2]) * scale + BigInt(digits || "0");
  return frac(match[1] ? -n : n, scale);
}

export function add(a: Fraction, b: Fraction): Fraction {
  return frac(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function sub(a: Fraction, b: Fraction): Fraction {
  return frac(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function mul(a: Fraction, b: Fraction): Fraction {
  return frac(a.n * b.n, a.d * b.d);
}

export function div(a: Fraction, b: Fraction): Fraction {
  return frac(a.n * b.d, a.d * b.n);
}

/** Negative when `a < b`. */
export function compare(a: Fraction, b: Fraction): number {
  const left = a.n * b.d;
  const right = b.n * a.d;
  return left < right ? -1 : left > right ? 1 : 0;
}

export const ZERO = frac(0n);

/** Truncate toward zero at `digits` decimal places, like the Python helper. */
export function truncate(value: Fraction, digits: number): Fraction {
  const scale = 10n ** BigInt(digits);
  const scaled = value.n * scale;
  let quotient = (scaled < 0n ? -scaled : scaled) / value.d;
  if (scaled < 0n) quotient = -quotient;
  return frac(quotient, scale);
}

/** Fixed-point decimal text with sign, like the Python helper. */
export function formatFraction(value: Fraction, digits: number): string {
  const negative = value.n < 0n;
  const scale = 10n ** BigInt(digits);
  const scaled = (negative ? -value.n : value.n) * scale;
  const scaledValue = scaled / value.d;
  const denominator = scale;
  const whole = scaledValue / denominator;
  const rest = scaledValue % denominator;
  return `${negative ? "-" : ""}${whole}.${String(rest).padStart(digits, "0")}`;
}

/** Percent text; `format_percent` multiplies by 100 first. */
export function formatPercent(value: Fraction, digits: number): string {
  return `${formatFraction(mul(value, frac(100n)), digits)}%`;
}
