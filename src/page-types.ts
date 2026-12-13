/** Shapes for a score-list page. */

import type { RecordCardData, Slot } from "./card-types";

export interface ListPageUser {
  name: string;
  dxRating: number;
  /** DXRatingRank enum name, matching the resource file name. */
  ratingRank: string;
  /** TitleColor enum name. */
  titleColor: string;
  title: string;
  /** GradeRank enum name. */
  gradeRank: string;
  /** ClassRank enum name. */
  classRank: string;
  iconId: number;
  plateId: number;
  /** User frame id, only used by the bests page. */
  frameId: number;
  /** ProberType enum name. */
  prober: string;
  mayMasked: boolean;
  /** Runtime asset URLs; the renderer downloads them, ids are the fallback. */
  iconUrl?: string;
  plateUrl?: string;
  frameUrl?: string;
}

export interface ListPageData {
  user: ListPageUser;
  records: RecordCardData[];
  pageNumber: number;
  totalPages: number;
  /** Seven entries, one per achievement rank. */
  rankCounts: number[];
  /** Seven entries, one per combo flag. */
  comboCounts: number[];
  totalCount: number;
  startIndex: number;
  tags: string[];
  version: string;
  now: string;
  /** Filter condition, e.g. `14+`; only used by the `level` tag. */
  condition: string;
}

/** Shapes for an information sheet (chart / record / theory), 1300px wide. */

export interface SheetSong {
  songId: number;
  title: string;
  artist: string;
  bpm: number;
  genre: string;
  /** ChartType enum: 0 standard, 2 DX, 3 utage. */
  type: number;
  versionTitle: string;
  jacketUrl: string;
}

export interface SheetNotes {
  tap: number;
  hold: number;
  slide: number;
  touch: number;
  break: number;
}

interface SheetChartCommon {
  difficulty: number;
  level: string;
  levelValue: number;
  charter?: string;
}

export interface ChartSheetChart extends SheetChartCommon {
  fitRating: number;
  notes: SheetNotes;
}

export interface RecordSheetChart extends SheetChartCommon {
  achievements?: number;
  /** AchievementsRank enum, 0 = D .. 13 = SSS+. */
  rank?: number;
  comboFlag?: number;
  syncFlag?: number;
  chartRating?: number;
}

export interface TheorySheetChart extends SheetChartCommon {
  notes: SheetNotes;
}

export interface SheetBase {
  song: SheetSong;
  /** Difficulty index the page is computed for (theory) or the utage side. */
  index: number;
  utage: boolean;
}

export interface ChartSheetData extends SheetBase {
  charts: ChartSheetChart[];
}

export interface RecordSheetData extends SheetBase {
  charts: RecordSheetChart[];
}

export interface TheorySheetData extends SheetBase {
  charts: TheorySheetChart[];
}

export interface SheetSlots {
  background?: Slot;
  jacket?: Slot;
  genreType?: Slot;
  version?: Slot;
  levelBase?: Slot;
  /** Per difficulty index; only the "+" levels have one. */
  levelPlus?: (Slot | undefined)[];
  /** Per difficulty index. */
  rank?: (Slot | undefined)[];
  combo?: (Slot | undefined)[];
  sync?: (Slot | undefined)[];
}
export interface BestsPageData {
  user: ListPageUser;
  /** Second player; required when `coop` or `steal` is tagged. */
  player2?: ListPageUser;
  /** B35 (or best-N) records. */
  everRecords: RecordCardData[];
  /** B15 (or current/新曲) records. */
  currentRecords: RecordCardData[];
  everRating: number;
  currentRating: number;
  tags: string[];
  version: string;
  now: string;
  /** Filter condition, e.g. `AllPerfect`. */
  condition?: string;
  /** `level_seg` suggestion values. */
  levelSeg?: { everMax: number; everMin: number; currentMax: number; currentMin: number };
}

export interface PageSlots {
  background?: Slot;
  frame?: Slot;
  level?: Slot;
  plate?: Slot;
  icon?: Slot;
  namebase?: Slot;
  ratingRank?: Slot;
  titleBackdrop?: Slot;
  classRank?: Slot;
  gradeRank?: Slot;
  proberStatus?: Slot;
  proberIcon?: Slot;
  frameOutline?: Slot;
  descBase?: Slot;
}

export interface BestsSlots {
  background?: Slot;
  frame?: Slot;
  plate?: Slot;
  icon?: Slot;
  namebase?: Slot;
  ratingRank?: Slot;
  titleBackdrop?: Slot;
  classRank?: Slot;
  gradeRank?: Slot;
  ratingBase?: Slot;
  proberStatus?: Slot;
  proberIcon?: Slot;
  frameOutline?: Slot;
  descBase?: Slot;
  levelSuggestion?: Slot;
  /** Coop double header: second player's assets and both side markers. */
  plate2?: Slot;
  ratingRank2?: Slot;
  titleBackdrop2?: Slot;
  classRank2?: Slot;
  gradeRank2?: Slot;
  sideIcon0?: Slot;
  sideIcon1?: Slot;
  proberStatus2?: Slot;
  proberIcon2?: Slot;
}

/** Gallery caption: one thumbnail plus its id and like count. */
export interface GalleryCaptionData {
  itemId: string;
  likeCount: number;
  /** Thumbnail URL, or an inline JPEG data URI up to ~500px. */
  thumbnailUrl: string;
  nsfw: boolean;
}

export interface GalleryCaptionSlots {
  image?: Slot;
}

/** One cropped jacket region, placed back at its source coordinates. */
export interface CoverCropData {
  index: number;
  jacketUrl: string;
  crop: { x: number; y: number; w: number; h: number };
}

export interface CoverCropSlots {
  jacket?: Slot;
}

export interface SettingPickerItem {
  id: string;
  name: string;
  imageUrl: string;
}

/** Nameplate, frame or icon picker grid. */
export interface SettingPickerData {
  kind: "frame" | "plate" | "icon";
  selected: string;
  items: SettingPickerItem[];
}

export interface SettingPickerSlots {
  items: (Slot | undefined)[];
}

/** Menu or feature poster header. */
export interface MenuPosterData {
  title: string;
  scene: "group" | "c2c";
}

export interface MenuPosterSlots {
  background?: Slot;
}

/** Arcade queue status panel. */
export interface QueuePanelMember {
  name: string;
}

export interface QueuePanelArcade {
  name: string;
  count: number;
  actionTimes: number;
  aliases: string[];
  lines: string[];
}

export interface QueuePanelLastAction {
  operator: string;
  before: number;
}

export interface QueuePanelData {
  arcadeName: string;
  count: number;
  updatedAt: string;
  members: QueuePanelMember[];
  lastAction?: QueuePanelLastAction;
  arcades: QueuePanelArcade[];
  timezone: string;
}

export interface QueuePanelSlots {
  background?: Slot;
}

/** Score legality report. */
export interface CheckReportFlagged {
  id: string;
  title: string;
  diff: string;
  ra: number;
  achievements: number;
}

export interface CheckReportData {
  total: number;
  flagged: CheckReportFlagged[];
  flaggedCount: number;
  normalPercent: number;
  elapsed: string;
  averageMs: number;
  disclaimer: string;
}

export interface CheckReportSlots {
  background?: Slot;
}

/** Latency history chart. */
export interface UptimePoint {
  ts: number;
  latencyMs: number;
  time: string;
  name: string;
}

export interface UptimeNamedSeries {
  name: string;
  points: [number, number][];
}

export interface UptimeChartData {
  series: UptimePoint[];
  namedSeries: UptimeNamedSeries[];
  statusText: string;
  online: boolean;
  xLabel: string;
  yLabel: string;
  footer: string;
}

export interface UptimeChartSlots {}

/** Song-guessing board. */
export interface WordleOpenedChar {
  char: string;
}

export interface WordleUsed {
  pic: number;
  aud: number;
  opc: number;
}

export interface WordleContent {
  index: number;
  titleMasked: string;
  isCorrect: boolean;
}

export interface WordleRow {
  index: number;
  display: string;
  opened: boolean;
  correct: boolean;
  tips: number;
  pictures: number;
  audio: number;
  characters: number;
}

export interface WordleBoardData {
  openedChars: WordleOpenedChar[];
  used: WordleUsed;
  contents: WordleContent[];
  opened: string[];
  rows: WordleRow[];
  timezone: string;
}

export interface WordleBoardSlots {
  background?: Slot;
}

/** Song-guessing leaderboard. */
export interface WordleRankRow {
  rank: number;
  name: string;
  score: string;
  times: number;
  isGuesser: boolean;
}

export interface WordleRankData {
  rows: WordleRankRow[];
  scope: "global";
  period: "7d";
  onBoardRate: string;
  footer: string;
  entries: WordleRankRow[];
}

export interface WordleRankSlots {
  background?: Slot;
}
