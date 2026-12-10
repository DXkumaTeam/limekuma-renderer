/** Effective rank for a record sheet row. */

import { compare, div, frac, parseFraction } from "./fraction";
import { RATING_THRESHOLDS } from "./sheet-const";

/**
 * Utage records carry their own rate, but a two-side utage chart derives it
 * from the achievement (achievement / 200 against the bot's threshold table).
 */
export function effectiveRank(
  achievements: number | undefined,
  explicit: number | undefined,
  chartCount: number,
): number | undefined {
  if (achievements == null) return undefined;
  if (chartCount < 2) return explicit;
  const value = div(parseFraction(achievements), frac(200n));
  for (const [i, [, n, d]] of RATING_THRESHOLDS.entries()) {
    if (compare(value, frac(n, d)) >= 0) return 13 - i;
  }
  return 0;
}
