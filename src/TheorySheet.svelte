<script lang="ts">
  /**
   * Theoretical-score sheet, ported from the bot's PIL `_achv_info_sync`
   * (1300x2000). The loss table is computed here from the note counts with
   * exact fractions, so the bot only ships numbers.
   */
  import { ZERO, add, div, formatPercent, frac, mul, truncate } from "./fraction";
  import type { SheetSlots, TheorySheetData } from "./page-types";
  import { SCORE_COLORS, TYPE_BLUE } from "./sheet-const";

  let { data, slots }: { data: TheorySheetData; slots: SheetSlots } = $props();

  const heavy = "HeavyLatin, HeavyCJK, HeavyFallback";
  const bold = "BoldLatin, BoldCJK, BoldFallback";
  const medium = "MediumLatin, MediumCJK, MediumFallback";
  const heavyCjk = "HeavyCJK, HeavyLatin, HeavyFallback";
  const mediumCjk = "MediumCJK, MediumLatin, MediumFallback";
  const scBold = "ScBoldCJK, ScBoldFallback";
  const scRegular = "ScRegularCJK, ScRegularFallback";

  const colors = ["rgb(14, 117, 54)", "rgb(214, 148, 19)", "rgb(192, 33, 56)", "rgb(103, 20, 141)", "rgb(186, 126, 232)"];
  const utageColor = "rgb(131, 19, 158)";
  const typeBlue = TYPE_BLUE;
  const typeWeight = [1, 2, 3, 1, 5];
  const exGreatWeights = [frac(1, 5), frac(2, 5), frac(1, 2)];
  const exWeights = [ZERO, frac(1, 4), frac(1, 2)];
  const exBonusWeights = [frac(3, 5), frac(7, 10), frac(1)];

  const stripPlus = (level: string) => level.replaceAll("+", "");
  const chart = $derived(data.charts[data.index]);
  const notes = $derived([chart.notes.tap, chart.notes.hold, chart.notes.slide, chart.notes.touch, chart.notes.break]);
  const sumScore = $derived(notes.reduce((sum, note, i) => sum + note * typeWeight[i] * 500, 0));
  const level = $derived(data.utage ? stripPlus(chart.level).replaceAll("?", "") : stripPlus(chart.level));
  const color = $derived(data.utage ? utageColor : colors[data.index]);
  const title = $derived(data.utage && data.charts.length > 1 ? `[${data.index + 1}P]${data.song.title}` : data.song.title);

  /** Loss cells: rows are note types, columns Perfect-Avoidance/Miss variants. */
  const cells = $derived.by(() => {
    const out: { x: number; y: number; text: string; color: string }[] = [];
    for (let i = 0; i < 7; i++) {
      const typeIndex = i < 5 ? i : 4;
      const great = i > 3 ? exGreatWeights[i - 4] : frac(1, 5);
      const good = i > 3 ? frac(3, 5) : frac(1, 2);
      for (let j = 0; j < 4; j++) {
        if (j > 1 && (i === 4 || i === 6)) break;
        if (notes[typeIndex] <= 0) continue;
        const weight = [ZERO, great, good, frac(1n)][j];
        let score = div(mul(weight, frac(500 * typeWeight[typeIndex])), frac(sumScore));
        if (i > 3) {
          const bonus = [exWeights[i - 4], ...exBonusWeights][j];
          score = add(score, div(div(bonus, frac(notes[4])), frac(100n)));
        }
        if (score.n > 0n) {
          out.push({
            x: 451 + j * 200,
            y: 1107 + i * 80,
            text: formatPercent(truncate({ n: -score.n, d: score.d }, 6), 4),
            color: SCORE_COLORS[j],
          });
        }
      }
    }
    return out;
  });
</script>

<div class="page">
  {#if slots.background}<img class="abs" style="left:0;top:0" src={slots.background.src} width={slots.background.width} height={slots.background.height} alt="" />{/if}

  <!-- header -->
  {#if slots.jacket}<img class="abs" style="left:204px;top:440px" src={slots.jacket.src} width="295" height="295" alt="" />{/if}
  <div class="abs" style="left:545px;top:626px;max-width:565px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:{heavyCjk};font-size:40px;color:#000">{title}</div>
  <div class="abs" style="left:545px;top:694px;max-width:565px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:{mediumCjk};font-size:30px;color:#000">{data.song.artist}</div>
  <div class="abs c" style="left:239px;top:872px;font-family:{medium};font-size:25px;color:{typeBlue}">{data.song.songId}</div>
  <div class="abs c" style="left:341px;top:872px;font-family:{medium};font-size:25px;color:{typeBlue}">{data.song.bpm}</div>

  {#if !data.utage}
    <div class="abs c" style="left:544px;top:872px;font-family:{scBold};font-size:25px;color:{typeBlue}">{data.song.genre}</div>
    {#if slots.genreType}<img class="abs" style="left:694px;top:852px" src={slots.genreType.src} width={slots.genreType.width} height={slots.genreType.height} alt="" />{/if}
    {#if slots.version}<img class="abs" style="left:860px;top:768px" src={slots.version.src} width={slots.version.width} height={slots.version.height} alt="" />{/if}
    <div class="abs" style="left:545px;top:729px;max-width:565px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:{scRegular};font-size:30px;color:#000">谱：{chart.charter ?? ""}</div>
  {:else if slots.genreType}
    <img class="abs" style="left:462px;top:830px" src={slots.genreType.src} width={slots.genreType.width} height={slots.genreType.height} alt="" />
  {/if}

  <!-- level -->
  {#if slots.levelBase}<img class="abs" style="left:164px;top:{data.utage ? 952 : 971}px" src={slots.levelBase.src} width={slots.levelBase.width} height={slots.levelBase.height} alt="" />{/if}
  {#if !data.utage && chart.level.includes("+") && slots.levelPlus?.[data.index]}
    <img class="abs" style="left:302px;top:953px" src={slots.levelPlus[data.index]!.src} width={slots.levelPlus[data.index]!.width} height={slots.levelPlus[data.index]!.height} alt="" />
  {/if}
  <div class="abs c" style="left:245px;top:1004px;font-family:{heavy};font-size:36px;color:{color}">{level}</div>

  <!-- loss table -->
  {#each cells as cell}
    <div class="abs c" style="left:{cell.x}px;top:{cell.y}px;font-family:{medium};font-size:36px;color:{cell.color}">{cell.text}</div>
  {/each}

  <!-- note counts -->
  {#each notes as note, i}
    {#if note > 0}
      <div class="abs c" style="left:{251 + i * 200}px;top:1778px;font-family:{medium};font-size:40px;color:{typeBlue}">{note}</div>
    {/if}
  {/each}
</div>

<style>
  .page { position: relative; width: 1300px; height: 2000px; }
  .abs { position: absolute; }
  .c { transform: translate(-50%, -50%); white-space: nowrap; line-height: 1; }
</style>
