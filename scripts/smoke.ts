/**
 * HTTP smoke test against a running instance.
 *
 *   RENDER_KEY=dev SMOKE_URL=http://127.0.0.1:5099 bun run scripts/smoke.ts
 *
 * Asserts status codes and response magic bytes; no pixel comparison (parity
 * runs stay manual, in the archived repo).
 */

const base = process.env.SMOKE_URL ?? "http://127.0.0.1:5099";
const key = process.env.RENDER_KEY ?? "";

const card = (tags: string[], extra: Record<string, unknown> = {}) => ({
  difficulty: 4,
  songId: 1234,
  songType: 2,
  title: "t",
  levelValue: 14.2,
  totalDXScore: 0,
  dxScore: 0,
  dxScoreRank: 5,
  rank: 13,
  achievements: 100.5,
  comboFlag: 4,
  syncFlag: 5,
  dxRating: 340,
  extraInfo: 2,
  tags,
  sn: 1,
  jacketUrl: "https://example.invalid/j.png",
  ...extra,
});

const user = {
  name: "p",
  dxRating: 15000,
  ratingRank: "Rainbow",
  titleColor: "Gold",
  title: "t",
  gradeRank: "FirstDan",
  classRank: "Legend",
  iconId: 1,
  plateId: 1,
  frameId: 1,
  iconUrl: "https://example.invalid/i.png",
  plateUrl: "https://example.invalid/p.png",
  frameUrl: "https://example.invalid/f.png",
  prober: "DivingFish",
  mayMasked: false,
};

const list = {
  user,
  records: [card(["fit_level"], { rank: 12, achievements: 100.2, dxRating: 300 })],
  pageNumber: 1,
  totalPages: 1,
  rankCounts: [0, 0, 0, 0, 0, 0, 1],
  comboCounts: [1, 0, 0, 0, 0, 0, 0],
  totalCount: 1,
  startIndex: 0,
  tags: ["level"],
  condition: "12+",
  version: "v",
  now: "n",
};

const sheet = (extra: Record<string, unknown> = {}) => ({
  song: {
    songId: 1234,
    title: "t",
    artist: "a",
    bpm: 120,
    genre: "g",
    type: 2,
    versionTitle: "maimai",
    jacketUrl: "https://example.invalid/j.png",
  },
  index: 0,
  utage: false,
  charts: [
    {
      difficulty: 0,
      level: "3+",
      levelValue: 3.2,
      charter: "c",
      notes: { tap: 10, hold: 10, slide: 10, touch: 10, break: 10 },
      fitRating: 3.1,
      achievements: 100.5,
      rank: 13,
      comboFlag: 4,
      syncFlag: 5,
      chartRating: 300,
    },
  ],
  ...extra,
});

const bests = (tags: string[], extra: Record<string, unknown> = {}) => ({
  user,
  everRecords: [card(tags)],
  currentRecords: [card(tags, { sn: 2 })],
  everRating: 340,
  currentRating: 340,
  tags,
  version: "v",
  now: "n",
  ...extra,
});

let failures = 0;
const check = (name: string, ok: boolean, detail = ""): void => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? ` ${detail}` : ""}`);
  if (!ok) failures++;
};

interface Case {
  name: string;
  path: string;
  headers?: Record<string, string>;
  body?: unknown;
  expect: number;
  magic?: string[];
}

const cases: Case[] = [
  { name: "healthz", path: "/healthz", expect: 200 },
  { name: "openapi", path: "/openapi.json", expect: 200 },
  { name: "missing key", path: "/render/record-card", body: {}, expect: 401 },
  { name: "bad schema", path: "/render/record-card", headers: { "x-render-key": key }, body: { difficulty: 4 }, expect: 400 },
  {
    name: "still card is jpeg",
    path: "/render/record-card",
    headers: { "x-render-key": key },
    body: card(["fit_level"], { rank: 12 }),
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "anime card is gif",
    path: "/render/record-card",
    headers: { "x-render-key": key },
    body: card(["anime", "fit_level"]),
    expect: 200,
    magic: ["47494638"],
  },
  { name: "list is jpeg", path: "/render/score-list", headers: { "x-render-key": key }, body: list, expect: 200, magic: ["ffd8"] },
  {
    name: "coop without player2",
    path: "/render/bests",
    headers: { "x-render-key": key },
    body: bests(["coop", "fit_level"]),
    expect: 400,
  },
  {
    name: "coop is jpeg",
    path: "/render/bests",
    headers: { "x-render-key": key },
    body: bests(["coop", "fit_level"], { player2: { ...user, name: "q", dxRating: 6800 } }),
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "chart sheet is jpeg",
    path: "/render/chart-sheet",
    headers: { "x-render-key": key },
    body: sheet(),
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "record sheet is jpeg",
    path: "/render/record-sheet",
    headers: { "x-render-key": key },
    body: sheet(),
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "theory sheet is jpeg",
    path: "/render/theory-sheet",
    headers: { "x-render-key": key },
    body: sheet(),
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "sheet without index",
    path: "/render/chart-sheet",
    headers: { "x-render-key": key },
    body: sheet({ index: undefined }),
    expect: 400,
  },
];

for (const item of cases) {
  const response = await fetch(base + item.path, {
    method: item.path.startsWith("/render") ? "POST" : "GET",
    headers: {
      "content-type": "application/json",
      ...(item.expect === 200 && item.path.startsWith("/render") ? { "x-schema-version": "1" } : {}),
      ...item.headers,
    },
    body: item.body === undefined ? undefined : JSON.stringify(item.body),
  });
  const bytes = Buffer.from(await response.arrayBuffer());
  const magic = item.magic?.some((prefix) => bytes.toString("hex").startsWith(prefix)) ?? true;
  check(item.name, response.status === item.expect && magic, `status=${response.status} magic=${magic}`);
}

console.log(failures === 0 ? "smoke passed" : `smoke failed: ${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
export {};
