/**
 * The render route table: endpoint path -> request schema and document builder.
 *
 * Kept apart from the HTTP entry point so `scripts/check-routes.ts` can compare
 * it with `openapi.yaml` without starting a server.
 */

import type { RecordCardData } from "./card-types";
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

export interface RenderRoute {
  schema: string;
  /** Builds the document for a validated body. */
  build: (body: unknown) => Promise<RenderDocument>;
}

export const routes: Record<string, RenderRoute> = {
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
