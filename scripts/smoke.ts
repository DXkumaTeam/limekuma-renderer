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
  difficulty: 4, songId: 1234, songType: 2, title: "t", levelValue: 14.2,
  totalDXScore: 0, dxScore: 0, dxScoreRank: 5, rank: 13, achievements: 100.5,
  comboFlag: 4, syncFlag: 5, dxRating: 340, extraInfo: 2, tags, sn: 1,
  jacketUrl: "https://example.invalid/j.png", ...extra,
});

const user = {
  name: "p", dxRating: 15000, ratingRank: "Rainbow", titleColor: "Gold", title: "t",
  gradeRank: "FirstDan", classRank: "Legend", iconId: 1, plateId: 1, frameId: 1,
  iconUrl: "https://example.invalid/i.png", plateUrl: "https://example.invalid/p.png",
  frameUrl: "https://example.invalid/f.png", prober: "DivingFish", mayMasked: false,
};

const list = {
  user,
  records: [card(["fit_level"], { rank: 12, achievements: 100.2, dxRating: 300 })],
  pageNumber: 1, totalPages: 1, rankCounts: [0, 0, 0, 0, 0, 0, 1],
  comboCounts: [1, 0, 0, 0, 0, 0, 0], totalCount: 1, startIndex: 0,
  tags: ["level"], condition: "12+", version: "v", now: "n",
};

let failures = 0;
const check = (name: string, ok: boolean, detail = ""): void => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? ` ${detail}` : ""}`);
  if (!ok) failures++;
};

interface Case { name: string; headers?: Record<string, string>; body?: unknown; expect: number; magic?: string[] }

const cases: Case[] = [
  { name: "healthz", expect: 200 },
  { name: "openapi", expect: 200 },
  { name: "missing key", body: {}, expect: 401 },
  { name: "bad schema", headers: { "x-render-key": key }, body: { difficulty: 4 }, expect: 400 },
  { name: "still card is jpeg", headers: { "x-render-key": key }, body: card(["fit_level"], { rank: 12 }), expect: 200, magic: ["ffd8"] },
  { name: "anime card is gif", headers: { "x-render-key": key }, body: card(["anime", "fit_level"]), expect: 200, magic: ["47494638"] },
  { name: "list is jpeg", headers: { "x-render-key": key }, body: list, expect: 200, magic: ["ffd8"] },
  { name: "info stub", headers: { "x-render-key": key }, body: {}, expect: 501 },
];

for (const item of cases) {
  const path = item.name === "healthz" ? "/healthz" : item.name === "openapi" ? "/openapi.json" : item.name.includes("card") ? "/render/record-card" : item.name === "list is jpeg" ? "/render/score-list" : item.name === "info stub" ? "/render/chart-sheet" : "/render/record-card";
  const response = await fetch(base + path, {
    method: path.startsWith("/render") ? "POST" : "GET",
    headers: { "content-type": "application/json", ...(item.expect === 200 && path.startsWith("/render") ? { "x-schema-version": "1" } : {}), ...(item.headers ?? {}) },
    body: item.body === undefined ? undefined : JSON.stringify(item.body),
  });
  const bytes = Buffer.from(await response.arrayBuffer());
  const magic = item.magic?.some((prefix) => bytes.toString("hex").startsWith(prefix)) ?? true;
  check(item.name, response.status === item.expect && magic, `status=${response.status} magic=${magic}`);
}

console.log(failures === 0 ? "smoke passed" : `smoke failed: ${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
export {};
