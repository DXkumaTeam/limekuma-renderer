/**
 * HTTP entry point.
 *
 * Bun.serve on 127.0.0.1. Every render request is authenticated with
 * X-Render-Key, strictly validated against openapi.yaml, and answered with
 * image bytes (JPEG still / GIF animation; the format follows the document).
 * Animation renders pass a 2-slot gate and return 429 BUSY when full.
 */

import { existsSync, readFileSync } from "node:fs";

import { cacheRoot, framesRoot, resourcesRoot } from "./assets";
import type { RecordCardData } from "./card-types";
import { renderDocument } from "./render-doc";
import type { RenderDocument } from "./render-doc";
import { buildListPage } from "./render-list";
import { buildBestsPage } from "./render-bests";
import { buildRecordCard } from "./render-card";
import { buildChartSheet, buildRecordSheet, buildTheorySheet } from "./render-sheets";
import { buildCoverCrop } from "./render-cover";
import { buildMenuPoster } from "./render-menu";
import { buildQueuePanel } from "./render-queue";
import { buildCheckReport } from "./render-check";
import { buildUptimeChart } from "./render-uptime";
import { buildGalleryCaption } from "./render-gallery";
import { buildSettingPicker } from "./render-settings";
import { buildWordleBoard, buildWordleRank } from "./render-wordle";
import type {
  BestsPageData,
  ChartSheetData,
  CheckReportData,
  CoverCropData,
  GalleryCaptionData,
  ListPageData,
  MenuPosterData,
  QueuePanelData,
  RecordSheetData,
  SettingPickerData,
  TheorySheetData,
  UptimeChartData,
  WordleBoardData,
  WordleRankData,
} from "./page-types";
import { templatesRoot } from "./ssr";
import { specDocument, validate } from "./validate";

const PORT = Number(process.env.PORT ?? 5001);
const HOST = process.env.HOST ?? "127.0.0.1";
const KEY = process.env.RENDER_KEY ?? "";
const STILL_TIMEOUT_MS = 60_000;
const ANIMATION_TIMEOUT_MS = 150_000;
const ANIMATION_SLOTS = 2;
const version: string =
  (JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version?: string }).version ?? "0";

let activeAnimations = 0;

interface RenderRoute {
  schema: string;
  /** Builds the document for a validated body. */
  build: (body: unknown) => Promise<RenderDocument>;
}

const routes: Record<string, RenderRoute> = {
  "/render/record-card": {
    schema: "RecordCardData",
    build: (body) => buildRecordCard(body as RecordCardData),
  },
  "/render/score-list": {
    schema: "ListPageData",
    build: (body) => buildListPage(body as ListPageData),
  },
  "/render/bests": {
    schema: "BestsPageData",
    build: (body) => buildBestsPage(body as BestsPageData),
  },
  "/render/chart-sheet": {
    schema: "ChartSheet",
    build: (body) => buildChartSheet(body as ChartSheetData),
  },
  "/render/record-sheet": {
    schema: "RecordSheet",
    build: (body) => buildRecordSheet(body as RecordSheetData),
  },
  "/render/theory-sheet": {
    schema: "TheorySheet",
    build: (body) => buildTheorySheet(body as TheorySheetData),
  },
  "/render/gallery-caption": {
    schema: "GalleryCaptionData",
    build: (body) => buildGalleryCaption(body as GalleryCaptionData),
  },
  "/render/cover-crop": {
    schema: "CoverCropData",
    build: (body) => buildCoverCrop(body as CoverCropData),
  },
  "/render/setting-picker": {
    schema: "SettingPickerData",
    build: (body) => buildSettingPicker(body as SettingPickerData),
  },
  "/render/menu-poster": {
    schema: "MenuPosterData",
    build: (body) => buildMenuPoster(body as MenuPosterData),
  },
  "/render/queue-panel": {
    schema: "QueuePanelData",
    build: (body) => buildQueuePanel(body as QueuePanelData),
  },
  "/render/check-report": {
    schema: "CheckReportData",
    build: (body) => buildCheckReport(body as CheckReportData),
  },
  "/render/uptime-chart": {
    schema: "UptimeChartData",
    build: (body) => buildUptimeChart(body as UptimeChartData),
  },
  "/render/wordle-board": {
    schema: "WordleBoardData",
    build: (body) => buildWordleBoard(body as WordleBoardData),
  },
  "/render/wordle-rank": {
    schema: "WordleRankData",
    build: (body) => buildWordleRank(body as WordleRankData),
  },
};

function log(level: "info" | "warn" | "error", requestId: string, message: string, extra: Record<string, unknown> = {}): void {
  console.log(JSON.stringify({ time: new Date().toISOString(), level, request_id: requestId, message, ...extra }));
}

function errorBody(code: string, message: string, requestId: string, details?: unknown): Response {
  return Response.json(
    { code, message, request_id: requestId, ...(details ? { details } : {}) },
    {
      status:
        code === "UNAUTHENTICATED" ? 401 : code === "BUSY" ? 429 : code === "NOT_IMPLEMENTED" ? 501 : code === "RENDER_FAILED" ? 500 : 400,
    },
  );
}

async function render(request: Request, path: string, requestId: string): Promise<Response> {
  if (KEY && request.headers.get("x-render-key") !== KEY) {
    return errorBody("UNAUTHENTICATED", "missing or wrong X-Render-Key", requestId);
  }

  const route = routes[path];
  if (!route) return errorBody("NOT_IMPLEMENTED", `${path} is not implemented yet`, requestId);

  const versionHeader = request.headers.get("x-schema-version");
  if (versionHeader !== "1") {
    return errorBody("INVALID_ARGUMENT", "X-Schema-Version must be 1", requestId);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorBody("INVALID_ARGUMENT", "body is not valid JSON", requestId);
  }

  const invalid = validate(route.schema, body);
  if (invalid) return errorBody("INVALID_ARGUMENT", "request does not match the schema", requestId, invalid);

  const document = await route.build(body);
  const animated = document.frameMs.length > 0;

  if (animated) {
    if (activeAnimations >= ANIMATION_SLOTS) {
      log("warn", requestId, "busy", { path, active: activeAnimations });
      return errorBody("BUSY", "animation gate is full", requestId);
    }
    activeAnimations++;
  }

  const started = performance.now();
  try {
    const timeout = AbortSignal.timeout(animated ? ANIMATION_TIMEOUT_MS : STILL_TIMEOUT_MS);
    const rendered = await Promise.race([
      renderDocument(document),
      new Promise<never>((_, reject) => timeout.addEventListener("abort", () => reject(new Error("render timeout")), { once: true })),
    ]);
    log("info", requestId, "rendered", {
      path,
      animated,
      fps: rendered.fps,
      frames: rendered.frames,
      bytes: rendered.body.byteLength,
      ms: Math.round(performance.now() - started),
    });
    return new Response(new Uint8Array(rendered.body), {
      headers: { "content-type": rendered.contentType, "x-request-id": requestId },
    });
  } finally {
    if (animated) activeAnimations--;
  }
}

const server = Bun.serve({
  hostname: HOST,
  port: PORT,
  maxRequestBodySize: 2 * 1024 * 1024,
  async fetch(request): Promise<Response> {
    const requestId = request.headers.get("x-request-id") || crypto.randomUUID();
    if (!KEY) log("warn", requestId, "RENDER_KEY unset; auth disabled");
    const url = new URL(request.url);

    if (url.pathname === "/healthz") {
      const probe = (dir: string) => existsSync(dir);
      return Response.json(
        {
          version,
          resources: probe(resourcesRoot()),
          frames: probe(framesRoot()),
          cache: probe(cacheRoot()),
          templates: templatesRoot() !== null && probe(templatesRoot()!),
        },
        { headers: { "x-request-id": requestId } },
      );
    }
    if (url.pathname === "/openapi.json") {
      return Response.json(specDocument(), { headers: { "x-request-id": requestId } });
    }
    if (request.method !== "POST") {
      return errorBody("INVALID_ARGUMENT", "use POST", requestId);
    }

    try {
      return await render(request, url.pathname, requestId);
    } catch (error) {
      log("error", requestId, "render failed", { path: url.pathname, error: String(error) });
      return errorBody("RENDER_FAILED", String(error), requestId);
    }
  },
});

log("info", "-", "listening", { host: HOST, port: PORT, pid: process.pid });
if (!templatesRoot()) log("warn", "-", "TEMPLATES_ROOT unset; component renders will fail");

let closing = false;
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    if (closing) return;
    closing = true;
    log("info", "-", "shutting down", { signal });
    server.stop();
    setTimeout(() => process.exit(0), 2000).unref();
  });
}
