/** Enums shared by the information sheets; indexes match the bot payloads. */

export const RANKS = ["D", "C", "B", "BB", "BBB", "A", "AA", "AAA", "S", "SPlus", "SS", "SSPlus", "SSS", "SSSPlus"];

export const COMBO = ["", "FullCombo", "FullComboPlus", "AllPerfect", "AllPerfectPlus"];
export const SYNC = ["", "SyncPlay", "FullSync", "FullSyncPlus", "FullSyncDX", "FullSyncDXPlus"];

export const LEVELS = ["Basic", "Advanced", "Expert", "Master", "ReMaster"];

/* Sheet colors live in the templates repository's `sheet-colors.ts`. */

/** Rank thresholds, highest first, as the bot's `ratings` table. */
export const RATING_THRESHOLDS: [string, number, number][] = [
  ["sssp", 201, 200],
  ["sss", 1, 1],
  ["ssp", 199, 200],
  ["ss", 99, 100],
  ["sp", 49, 50],
  ["s", 97, 100],
  ["aaa", 47, 50],
  ["aa", 9, 10],
  ["a", 4, 5],
  ["bbb", 3, 4],
  ["bb", 7, 10],
  ["b", 3, 5],
  ["c", 1, 2],
  ["d", 0, 1],
];
