<script lang="ts">
  /**
   * Chart information sheet, ported from the bot's PIL `_chart_info_sync`
   * (1300x2000). Levels, fit ratings, note counts and charters are pure text
   * over the resource background; the utage variant has its own 1300x1802
   * background and only carries the chosen side.
   */
  import type { ChartSheetData, SheetSlots } from "./page-types";

  let { data, slots }: { data: ChartSheetData; slots: SheetSlots } = $props();

  const heavy = "HeavyLatin, HeavyCJK, HeavyFallback";
  const bold = "BoldLatin, BoldCJK, BoldFallback";
  const medium = "MediumLatin, MediumCJK, MediumFallback";
  const heavyCjk = "HeavyCJK, HeavyLatin, HeavyFallback";
  const mediumCjk = "MediumCJK, MediumLatin, MediumFallback";
  const scBold = "ScBoldCJK, ScBoldFallback";
  const scRegular = "ScRegularCJK, ScRegularFallback";

  const colors = ["rgb(14, 117, 54)", "rgb(214, 148, 19)", "rgb(192, 33, 56)", "rgb(103, 20, 141)", "rgb(186, 126, 232)"];
  const utageColor = "rgb(131, 19, 158)";
  const typeBlue = "rgb(53, 74, 164)";
  const charterColors = ["rgb(192, 33, 56)", "rgb(103, 20, 141)", "rgb(186, 126, 232)"];

  const stripPlus = (level: string) => level.replaceAll("+", "");
  const title = $derived(data.utage && data.charts.length > 1 ? `[${data.index + 1}P]${data.song.title}` : data.song.title);
  const utageChart = $derived(data.charts[data.index] ?? data.charts[0]);
  const notes = (chart: ChartSheetData["charts"][number]) =>
    [chart.notes.tap, chart.notes.hold, chart.notes.slide, chart.notes.touch, chart.notes.break];
  const utageNotes = $derived(notes(utageChart));
  const utageTotal = $derived(utageNotes.reduce((sum, n) => sum + n, 0));

  /** Total, tap, hold, slide, touch, break, dx score. */
  const rows = (chart: ChartSheetData["charts"][number]) => {
    const listed = notes(chart);
    const total = listed.reduce((sum, n) => sum + n, 0);
    return [total, ...listed, total * 3];
  };

  /** Fixed-point with exactly two decimals, truncating like the bot. */
  const fit = (value: number) => {
    const text = String(value);
    const dot = text.indexOf(".");
    const raw = dot < 0 ? "" : (text.slice(dot + 1) + "00").slice(0, 2);
    return `${text.slice(0, dot < 0 ? text.length : dot)}.${raw}`;
  };
</script>

<div class="page" style="height:{data.utage ? 1802 : 2000}px">
  {#if slots.background}<img class="abs" style="left:0;top:0" src={slots.background.src} width={slots.background.width} height={slots.background.height} alt="" />{/if}

  <!-- header -->
  {#if slots.jacket}<img class="abs" style="left:204px;top:440px" src={slots.jacket.src} width="295" height="295" alt="" />{/if}
  <div class="abs" style="left:545px;top:626px;max-width:565px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:{heavyCjk};font-size:40px;color:#000">{title}</div>
  <div class="abs" style="left:545px;top:694px;max-width:565px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:{mediumCjk};font-size:30px;color:#000">{data.song.artist}</div>
  <div class="abs c" style="left:239px;top:872px;font-family:{medium};font-size:25px;color:{typeBlue}">{data.song.songId}</div>
  <div class="abs c" style="left:341px;top:872px;font-family:{medium};font-size:25px;color:{typeBlue}">{data.song.bpm}</div>

  {#if !data.utage}
    <!-- type / version -->
    <div class="abs c" style="left:544px;top:872px;font-family:{scBold};font-size:25px;color:{typeBlue}">{data.song.genre}</div>
    {#if slots.genreType}<img class="abs" style="left:694px;top:852px" src={slots.genreType.src} width={slots.genreType.width} height={slots.genreType.height} alt="" />{/if}
    {#if slots.version}<img class="abs" style="left:860px;top:768px" src={slots.version.src} width={slots.version.width} height={slots.version.height} alt="" />{/if}

    <!-- levels -->
    {#each data.charts as chart, i}
      {@const x = 395 + i * 170}
      {#if chart.level.includes("+") && slots.levelPlus?.[i]}
        <img class="abs" style="left:{x + 33}px;top:976px" src={slots.levelPlus[i]!.src} width={slots.levelPlus[i]!.width} height={slots.levelPlus[i]!.height} alt="" />
      {/if}
      <div class="abs c" style="left:{x}px;top:1046px;font-family:{heavy};font-size:50px;color:{colors[i]}">{stripPlus(chart.level)}</div>
      <div class="abs c" style="left:{x}px;top:1124px;font-family:{medium};font-size:16px;color:{colors[i]}">{chart.levelValue} | {fit(chart.fitRating)}</div>
    {/each}

    <!-- notes -->
    {#each data.charts as chart, i}
      {#each rows(chart) as note, row}
        {#if note > 0}
          <div class="abs c" style="left:{395 + i * 170}px;top:{1200 + row * 80}px;font-family:{medium};font-size:40px;color:{colors[i]}">{note}</div>
        {/if}
      {/each}
    {/each}

    <!-- charters -->
    {#each data.charts.slice(2) as chart, i}
      <div class="abs c" style="left:{448 + i * 292}px;top:1792px;font-family:{mediumCjk};font-size:20px;color:{charterColors[i]}">{chart.charter ?? ""}</div>
    {/each}

    <div class="abs" style="left:545px;top:729px;max-width:565px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:{scRegular};font-size:30px;color:#000">谱：{data.charts[data.index]?.charter ?? ""}</div>
  {:else}
    <!-- utage level -->
    <div class="abs c" style="left:650px;top:1046px;font-family:{heavy};font-size:50px;color:{utageColor}">{stripPlus(utageChart.level).replaceAll("?", "")}</div>

    <!-- utage notes -->
    {#each utageNotes as note, i}
      {#if note > 0}
        <div class="abs c" style="left:{310 + i * 170}px;top:1258px;font-family:{medium};font-size:40px;color:{utageColor}">{note}</div>
      {/if}
    {/each}
    <div class="abs c" style="left:438px;top:1415px;font-family:{medium};font-size:40px;color:{utageColor}">{utageTotal}</div>
    <div class="abs c" style="left:863px;top:1415px;font-family:{medium};font-size:40px;color:{utageColor}">{utageTotal * 3}</div>
  {/if}
</div>

<style>
  .page { position: relative; width: 1300px; height: 2000px; }
  .abs { position: absolute; }
  .c { transform: translate(-50%, -50%); white-space: nowrap; line-height: 1; }
</style>
