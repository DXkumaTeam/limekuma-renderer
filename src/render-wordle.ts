/** Song-guessing board and leaderboard. */

import { render } from "svelte/server";

import { renderHtml } from "./font-face";
import { ImageBag } from "./images";
import type { WordleBoardData, WordleRankData } from "./page-types";
import type { RenderDocument } from "./render-doc";
import { createSlotContext } from "./slots";
import { component, slotsFor } from "./ssr";

export const WORDLE_BOARD_WIDTH = 900;
export const WORDLE_BOARD_HEIGHT = 480;
export const WORDLE_RANK_WIDTH = 900;
export const WORDLE_RANK_HEIGHT = 420;

async function build<TData>(
  file: string,
  frame: string,
  data: TData,
  fallback: { width: number; height: number },
): Promise<RenderDocument> {
  const bag = new ImageBag();
  const ctx = createSlotContext(bag, frame, [], [], []);
  const factory = await slotsFor(file);
  const slots = (await factory?.(data, ctx)) ?? {};
  const { module, css: scoped, size } = await component<any>(file);
  const { width, height } = size?.(data) ?? fallback;
  const rendered = render(module, { props: { data, slots } });
  return { html: `<style>${scoped}</style>${rendered.body}`, images: bag.list(), frameMs: [], durations: [], width, height };
}

export async function buildWordleBoard(data: WordleBoardData): Promise<RenderDocument> {
  return build("WordleBoard.svelte", "wordle-board", data, { width: WORDLE_BOARD_WIDTH, height: WORDLE_BOARD_HEIGHT });
}

export async function renderWordleBoard(data: WordleBoardData): Promise<Buffer> {
  const doc = await buildWordleBoard(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
}

export async function buildWordleRank(data: WordleRankData): Promise<RenderDocument> {
  return build("WordleRank.svelte", "wordle-rank", data, { width: WORDLE_RANK_WIDTH, height: WORDLE_RANK_HEIGHT });
}

export async function renderWordleRank(data: WordleRankData): Promise<Buffer> {
  const doc = await buildWordleRank(data);
  return renderHtml(doc.html, doc.images, { width: doc.width, height: doc.height, format: "png" });
}
