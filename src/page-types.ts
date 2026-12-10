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

/** Shapes for a bests (rating-object) page. */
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

