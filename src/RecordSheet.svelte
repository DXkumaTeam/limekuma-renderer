<script lang="ts">
  /**
   * Record information sheet, ported from the bot's PIL `_record_info_sync`
   * (1300x2000) and its utage variant (1300x1296). One row per difficulty;
   * achievements, rank, combo/sync flags and chart rating arrive pre-picked.
   */
  import type { RecordSheetData, SheetSlots } from "./page-types";

  let { data, slots }: { data: RecordSheetData; slots: SheetSlots } = $props();

  const heavy = "HeavyLatin, HeavyCJK, HeavyFallback";
  const bold = "BoldLatin, BoldCJK, BoldFallback";
  const medium = "MediumLatin, MediumCJK, MediumFallback";
  const heavyCjk = "HeavyCJK, HeavyLatin, HeavyFallback";
  const mediumCjk = "MediumCJK, MediumLatin, MediumFallback";
  const scBold = "ScBoldCJK, ScBoldFallback";

  const colors = ["rgb(14, 117, 54)", "rgb(214, 148, 19)", "rgb(192, 33, 56)", "rgb(103, 20, 141)", "rgb(186, 126, 232)"];
  const utageColor = "rgb(131, 19, 158)";
  const typeBlue = "rgb(53, 74, 164)";

  const stripPlus = (level: string) => level.replaceAll("+", "");

  /** `achievements` with the decimal part padded to four places, then `%`. */
  const achieve = (value: number) => {
    const text = String(value);
    const dot = text.indexOf(".");
    const whole = dot < 0 ? text : text.slice(0, dot);
    const decimal = dot < 0 ? "0" : text.slice(dot + 1);
    return `${whole}.${(decimal + "0000").slice(0, 4)}%`;
  };

  const utage = $derived(data.utage ? data.charts[0] : undefined);
</script>

<div class="page" style="height:{data.utage ? 1296 : 2000}px">
  {#if slots.background}<img class="abs" style="left:0;top:0" src={slots.background.src} width={slots.background.width} height={slots.background.height} alt="" />{/if}

  <!-- header -->
  {#if slots.jacket}<img class="abs" style="left:204px;top:440px" src={slots.jacket.src} width="295" height="295" alt="" />{/if}
  <div class="abs" style="left:545px;top:626px;max-width:565px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:{heavyCjk};font-size:40px;color:#000">{data.song.title}</div>
  <div class="abs" style="left:545px;top:694px;max-width:565px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:{mediumCjk};font-size:30px;color:#000">{data.song.artist}</div>
  <div class="abs c" style="left:239px;top:872px;font-family:{medium};font-size:25px;color:{typeBlue}">{data.song.songId}</div>
  <div class="abs c" style="left:341px;top:872px;font-family:{medium};font-size:25px;color:{typeBlue}">{data.song.bpm}</div>

  {#if !data.utage}
    <!-- type / version -->
    <div class="abs c" style="left:544px;top:872px;font-family:{scBold};font-size:25px;color:{typeBlue}">{data.song.genre}</div>
    {#if slots.genreType}<img class="abs" style="left:694px;top:852px" src={slots.genreType.src} width={slots.genreType.width} height={slots.genreType.height} alt="" />{/if}
    {#if slots.version}<img class="abs" style="left:860px;top:768px" src={slots.version.src} width={slots.version.width} height={slots.version.height} alt="" />{/if}

    {#each data.charts as chart, i}
      {@const y = 150 * i}
      {#if chart.level.includes("+") && slots.levelPlus?.[i]}
        <img class="abs" style="left:262px;top:{1030 + y}px" src={slots.levelPlus[i]!.src} width={slots.levelPlus[i]!.width} height={slots.levelPlus[i]!.height} alt="" />
      {/if}
      <div class="abs c" style="left:229px;top:{1100 + y}px;font-family:{heavy};font-size:50px;color:{colors[i]}">{stripPlus(chart.level)}</div>

      {#if chart.achievements == null}
        <div class="abs c" style="left:1047px;top:{1102 + y}px;font-family:{mediumCjk};font-size:20px;color:{colors[i]}">{chart.levelValue}->---</div>
      {:else}
        <div class="abs c" style="left:471px;top:{1102 + y}px;font-family:{medium};font-size:43px;color:{colors[i]}">{achieve(chart.achievements)}</div>
        {#if slots.rank?.[i]}<img class="abs" style="left:646px;top:{1074 + y}px" src={slots.rank[i]!.src} width={slots.rank[i]!.width} height={slots.rank[i]!.height} alt="" />{/if}
        {#if chart.comboFlag && slots.combo?.[i]}<img class="abs" style="left:809px;top:{1058 + y}px" src={slots.combo[i]!.src} width={slots.combo[i]!.width} height={slots.combo[i]!.height} alt="" />{/if}
        {#if chart.syncFlag && slots.sync?.[i]}<img class="abs" style="left:895px;top:{1058 + y}px" src={slots.sync[i]!.src} width={slots.sync[i]!.width} height={slots.sync[i]!.height} alt="" />{/if}
        <div class="abs c" style="left:1047px;top:{1102 + y}px;font-family:{mediumCjk};font-size:20px;color:{colors[i]}">{chart.levelValue}->{chart.chartRating && chart.chartRating > 0 ? chart.chartRating : "---"}</div>
      {/if}
    {/each}
  {:else if utage}
    <div class="abs c" style="left:229px;top:1100px;font-family:{heavy};font-size:50px;color:{utageColor}">{stripPlus(utage.level).replaceAll("?", "")}</div>
    {#if utage.achievements != null}
      <div class="abs c" style="left:471px;top:1102px;font-family:{medium};font-size:43px;color:{utageColor}">{achieve(utage.achievements)}</div>
      {#if slots.rank?.[0]}<img class="abs" style="left:646px;top:1074px" src={slots.rank[0]!.src} width={slots.rank[0]!.width} height={slots.rank[0]!.height} alt="" />{/if}
      {#if utage.comboFlag && slots.combo?.[0]}<img class="abs" style="left:809px;top:1058px" src={slots.combo[0]!.src} width={slots.combo[0]!.width} height={slots.combo[0]!.height} alt="" />{/if}
      {#if utage.syncFlag && slots.sync?.[0]}<img class="abs" style="left:895px;top:1058px" src={slots.sync[0]!.src} width={slots.sync[0]!.width} height={slots.sync[0]!.height} alt="" />{/if}
    {/if}
  {/if}
</div>

<style>
  .page { position: relative; width: 1300px; }
  .abs { position: absolute; }
  .c { transform: translate(-50%, -50%); white-space: nowrap; line-height: 1; }
</style>
