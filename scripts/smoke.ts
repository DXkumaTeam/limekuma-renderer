/**
 * HTTP smoke test against a running instance.
 *
 *   RENDER_KEY=dev SMOKE_URL=http://127.0.0.1:5099 bun run scripts/smoke.ts
 *
 * Bodies come from `fixtures/` so the same samples serve the bot's tests.
 * Asserts status codes and response magic bytes; no pixel comparison (parity
 * runs stay manual, in the archived repo).
 */

const base = process.env.SMOKE_URL ?? "http://127.0.0.1:5099";
const key = process.env.RENDER_KEY ?? "";

const fixture = async (name: string): Promise<unknown> =>
  JSON.parse(await Bun.file(new URL(`../fixtures/${name}`, import.meta.url)).text());

let failures = 0;
const check = (name: string, ok: boolean, detail = ""): void => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? ` ${detail}` : ""}`);
  if (!ok) failures++;
};

interface Case {
  name: string;
  path: string;
  headers?: Record<string, string>;
  fixture?: string;
  expect: number;
  magic?: string[];
}

const cases: Case[] = [
  { name: "healthz", path: "/healthz", expect: 200 },
  { name: "openapi", path: "/openapi.json", expect: 200 },
  { name: "missing key", path: "/render/record-card", expect: 401 },
  { name: "bad schema", path: "/render/record-card", headers: { "x-render-key": key }, fixture: "chart-sheet.json", expect: 400 },
  {
    name: "still card is jpeg",
    path: "/render/record-card",
    headers: { "x-render-key": key },
    fixture: "record-card.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "anime card is gif",
    path: "/render/record-card",
    headers: { "x-render-key": key },
    fixture: "record-card-anime.json",
    expect: 200,
    magic: ["47494638"],
  },
  {
    name: "list is jpeg",
    path: "/render/score-list",
    headers: { "x-render-key": key },
    fixture: "score-list.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "coop without player2",
    path: "/render/bests",
    headers: { "x-render-key": key },
    fixture: "bests-coop-missing-player2.json",
    expect: 400,
  },
  {
    name: "coop is jpeg",
    path: "/render/bests",
    headers: { "x-render-key": key },
    fixture: "bests-coop.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "chart sheet is jpeg",
    path: "/render/chart-sheet",
    headers: { "x-render-key": key },
    fixture: "chart-sheet.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "record sheet is jpeg",
    path: "/render/record-sheet",
    headers: { "x-render-key": key },
    fixture: "record-sheet.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "theory sheet is jpeg",
    path: "/render/theory-sheet",
    headers: { "x-render-key": key },
    fixture: "theory-sheet.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "uptime chart is jpeg",
    path: "/render/uptime-chart",
    headers: { "x-render-key": key },
    fixture: "uptime-chart.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "check report is jpeg",
    path: "/render/check-report",
    headers: { "x-render-key": key },
    fixture: "check-report.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "queue panel is jpeg",
    path: "/render/queue-panel",
    headers: { "x-render-key": key },
    fixture: "queue-panel.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "menu poster is jpeg",
    path: "/render/menu-poster",
    headers: { "x-render-key": key },
    fixture: "menu-poster.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "gallery caption is jpeg",
    path: "/render/gallery-caption",
    headers: { "x-render-key": key },
    fixture: "gallery-caption.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "cover crop is jpeg",
    path: "/render/cover-crop",
    headers: { "x-render-key": key },
    fixture: "cover-crop.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "setting picker is jpeg",
    path: "/render/setting-picker",
    headers: { "x-render-key": key },
    fixture: "setting-picker.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "wordle board is jpeg",
    path: "/render/wordle-board",
    headers: { "x-render-key": key },
    fixture: "wordle-board.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "wordle rank is jpeg",
    path: "/render/wordle-rank",
    headers: { "x-render-key": key },
    fixture: "wordle-rank.json",
    expect: 200,
    magic: ["ffd8"],
  },
  {
    name: "sheet without index",
    path: "/render/chart-sheet",
    headers: { "x-render-key": key },
    fixture: "chart-sheet-missing-index.json",
    expect: 400,
  },
];

for (const item of cases) {
  const response = await fetch(base + item.path, {
    method: item.path.startsWith("/render") ? "POST" : "GET",
    headers: {
      "content-type": "application/json",
      ...(item.expect !== 401 && item.path.startsWith("/render") ? { "x-schema-version": "1" } : {}),
      ...item.headers,
    },
    body: item.fixture ? JSON.stringify(await fixture(item.fixture)) : undefined,
  });
  const bytes = Buffer.from(await response.arrayBuffer());
  const magic = item.magic?.some((prefix) => bytes.toString("hex").startsWith(prefix)) ?? true;
  check(item.name, response.status === item.expect && magic, `status=${response.status} magic=${magic}`);
}

console.log(failures === 0 ? "smoke passed" : `smoke failed: ${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
export {};
