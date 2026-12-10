<script lang="ts">
  /**
 * Single-score record card, ported 1:1 from Layouts/modules/record_card.xml.
 *
 * Every coordinate, size and colour comes from that layout. Assets arrive
 * pre-positioned by the renderer as slots: a static image (`src`/`width`/
 * `height`) or an already-built frame sequence (`html`, plus its keyframes in
 * `css`), so this component stays layout-only.
 */
  import type { RecordCardData, RecordCardSlots } from "./card-types";

  let { data, slots, css = "" }: { data: RecordCardData; slots: RecordCardSlots; css?: string } = $props();

  const isBlueTier = $derived(data.difficulty >= 4);
  const needSpEff = $derived(
    data.tags.includes("anime") && data.rank === 13 && data.dxRating >= 315 && data.difficulty >= 4,
  );
  const textColor = $derived(needSpEff || !isBlueTier ? "#FFFFFF" : "#588CCC");

  const achievementInteger = $derived(Math.trunc(data.achievements));
  const achievementDecimal = $derived(Math.trunc((data.achievements - Math.trunc(data.achievements)) * 10000));
  const levelInteger = $derived(Math.trunc(data.levelValue));
  // The 10/100 fold is binary-inexact (14.2 - 14 = 0.19999...), so round
  // before truncating to keep the last digit at 20 rather than 19.
  const levelDecimal = $derived(
    Math.trunc(Number((data.levelValue - Math.trunc(data.levelValue)).toFixed(6)) * (data.tags.includes("fit_level") ? 100 : 10)),
  );

  const fmt = (value: number, digits: number): string => {
    if (value === 0) return "-";
    return `${value >= 0 ? "+" : "-"}${Math.abs(value).toFixed(digits)}`;
  };
  const fmtSignedInt = (value: number): string => (value === 0 ? "0" : `${value > 0 ? "+" : "-"}${Math.abs(value)}`);

  const starRank = $derived(data.dxScoreRank < 3 ? 1 : data.dxScoreRank < 5 ? 2 : 3);
  const stars = $derived(Array.from({ length: data.dxScoreRank }, () => starRank));
  const comboMask = $derived(needSpEff);
</script>

{@html `<style>${css}</style>`}

<div class="card" style="color:{textColor}">
  {#if slots.background}
    <div style="position:absolute;inset:0">
      {#if slots.background.html}{@html slots.background.html}{:else}<img src={slots.background.src} width="1000" height="315" alt="" />{/if}
    </div>
  {/if}

  {#if slots.jacket}
    <img
      src={slots.jacket.src}
      width={slots.jacket.width}
      height={slots.jacket.height}
      style="position:absolute;left:36px;top:40px"
      alt=""
    />
  {/if}

  {#if slots.rank}
    <img
      src={slots.rank.src}
      width={slots.rank.width}
      height={slots.rank.height}
      style="position:absolute;left:762px;top:78px"
      alt=""
    />
  {/if}

  {#if needSpEff && slots.maskJacket}
    <div style="position:absolute;left:13px;top:17px;width:270px;height:270px">
      {#if slots.maskJacket.html}{@html slots.maskJacket.html}{:else}<img src={slots.maskJacket.src} width="270" height="270" style="mix-blend-mode:screen" alt="" />{/if}
    </div>
  {/if}

  {#if needSpEff && slots.maskRank}
    <div style="position:absolute;left:790px;top:78px;width:200px;height:120px">
      {#if slots.maskRank.html}{@html slots.maskRank.html}{:else}<img src={slots.maskRank.src} width="200" height="120" style="mix-blend-mode:screen" alt="" />{/if}
    </div>
  {/if}

  {#if slots.chartType}
    <img src={slots.chartType.src} width={slots.chartType.width} height={slots.chartType.height} style="position:absolute;left:775px;top:12px" alt="" />
  {/if}

  {#if data.comboFlag > 0}
    <img
      src={slots.combo?.src}
      width={slots.combo?.width}
      height={slots.combo?.height}
      style="position:absolute;left:779px;top:188px"
      alt=""
    />
    {#if comboMask && slots.maskCombo}
      <div style="position:absolute;left:774px;top:189px;width:110px;height:110px">
        {#if slots.maskCombo.html}{@html slots.maskCombo.html}{:else}<img src={slots.maskCombo.src} width="110" height="110" style="mix-blend-mode:screen" alt="" />{/if}
      </div>
    {/if}
  {/if}

  {#if data.syncFlag > 0}
    <img
      src={slots.sync?.src}
      width={slots.sync?.width}
      height={slots.sync?.height}
      style="position:absolute;left:873px;top:188px"
      alt=""
    />
    {#if comboMask && slots.maskCombo}
      <div style="position:absolute;left:868px;top:189px;width:110px;height:110px">
        {#if slots.maskCombo.html}{@html slots.maskCombo.html}{:else}<img src={slots.maskCombo.src} width="110" height="110" style="mix-blend-mode:screen" alt="" />{/if}
      </div>
    {/if}
  {/if}

  <div style="position:absolute;left:569px;top:179px;display:flex">
    {#each stars as star}
      <img src={slots.star?.(star) ?? ""} width="38.4" height="38.4" style="margin-right:-7.5px" alt="" />
    {/each}
  </div>

  <div class="text" style="position:absolute;left:295px;top:25px;max-width:450px;font-family:BoldLatin, BoldCJK, BoldFallback;font-size:40px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
    {data.title}
  </div>

  <div style="position:absolute;left:371px;top:90px;display:flex;align-items:flex-start">
    <span style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:76px;line-height:1">{achievementInteger}.</span>
    <span style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:54px;line-height:1;margin-left:2px;margin-top:18px">{String(achievementDecimal).padStart(4, "0")}</span>
    <span style="font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:65px;line-height:1;margin-left:2px;margin-top:10px">%</span>
  </div>

  <div style="position:absolute;left:375px;top:182px;display:flex;align-items:flex-start">
    <span style="font-family:BoldLatin, BoldCJK, BoldFallback;font-size:34px;line-height:1">{levelInteger}.</span>
    <span style="font-family:BoldLatin, BoldCJK, BoldFallback;font-size:28px;line-height:1;margin-left:1px;margin-top:5px">{String(levelDecimal).padStart(data.tags.includes("fit_level") ? 2 : 1, "0")}</span>
  </div>

  {#if data.tags.includes("fit_level")}
    <div style="position:absolute;left:376px;top:161px;font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:22px">{fmt(data.levelValue - data.extraInfo, 2)}</div>
  {:else if data.tags.includes("std_dev")}
    <div style="position:absolute;left:376px;top:161px;font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:22px">{fmt(data.extraInfo, 2)}</div>
  {/if}

  <div style="position:absolute;left:548px;top:182px;transform:translateX(-100%);font-family:BoldLatin, BoldCJK, BoldFallback;font-size:34px">{data.dxRating}</div>

  {#if data.tags.includes("steal")}
    <div style="position:absolute;left:550px;top:172px;font-family:HeavyLatin, HeavyCJK, HeavyFallback;font-size:20px">{fmtSignedInt(data.extraInfo - data.dxRating)}</div>
  {/if}

  <div style="position:absolute;left:335px;top:245px;transform:translateX(-50%);display:flex;align-items:flex-start">
    <span style="font-family:BoldLatin, BoldCJK, BoldFallback;font-size:24px;color:#FFFFFF;margin-top:5px">#</span>
    <span style="font-family:BoldLatin, BoldCJK, BoldFallback;font-size:30px;color:#FFFFFF">{data.sn}</span>
  </div>

  <div style="position:absolute;left:386px;top:245px;display:flex;align-items:flex-start">
    <span style="font-family:BoldLatin, BoldCJK, BoldFallback;font-size:24px;color:#1C2B78;margin-top:5px">No.</span>
    <span style="font-family:BoldLatin, BoldCJK, BoldFallback;font-size:30px;color:#1C2B78">{data.songId}</span>
  </div>

  <div style="position:absolute;left:734px;top:245px;transform:translateX(-100%);display:flex;align-items:flex-start">
    <span style="font-family:BoldLatin, BoldCJK, BoldFallback;font-size:30px;color:#1C2B78">{data.dxScore}/</span>
    <span style="font-family:BoldLatin, BoldCJK, BoldFallback;font-size:24px;color:#1C2B78;margin-top:5px">{data.totalDXScore}</span>
  </div>

  {#if data.tags.includes("coop") && slots.side}
    <img src={slots.side.src} width={slots.side.width} height={slots.side.height} style="position:absolute;left:43px;top:48px" alt="" />
  {/if}
</div>

<style>
  .card {
    position: relative;
    width: 1000px;
    height: 315px;
    background: #000;
  }
</style>
