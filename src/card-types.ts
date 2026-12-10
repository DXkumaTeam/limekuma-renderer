/** Shared shapes between the card component and its renderer. */

export interface Slot {
  src?: string;
  width?: number;
  height?: number;
  /** Pre-built frame sequence markup (wins over `src`). */
  html?: string;
}

export interface RecordCardData {
  /** Chart.Difficulty: 0 Basic .. 5 ReMaster. */
  difficulty: number;
  songId: number;
  /** 0 Standard, 2 DX, 3 Utage. */
  songType: number;
  title: string;
  levelValue: number;
  totalDXScore: number;
  dxScore: number;
  dxScoreRank: number;
  /** AchievementsRank enum, 13 = SSS+. */
  rank: number;
  achievements: number;
  comboFlag: number;
  syncFlag: number;
  dxRating: number;
  extraInfo: number;
  tags: string[];
  sn: number;
  /** Jacket URL, downloaded by the renderer; falls back to the cache by songId. */
  jacketUrl?: string;
}

export interface RecordCardSlots {
  background?: Slot;
  jacket?: Slot;
  rank?: Slot;
  maskJacket?: Slot;
  maskRank?: Slot;
  maskCombo?: Slot;
  chartType?: Slot;
  combo?: Slot;
  sync?: Slot;
  side?: Slot;
  star?: (rank: number) => string;
}
