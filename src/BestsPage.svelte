<script lang="ts">
  /**
 * Bests (rating-object) page, ported from Layouts/bests.xml and bests_header.xml.
 *
 * Cards arrive pre-rendered because each one is its own frame-sequence
 * document; this component owns the background, the header, the rating line and
 * the two record sections only.
 */
  import type { Slot } from "./card-types";
  import type { BestsPageData, BestsSlots } from "./page-types";


  let {
    data,
    slots,
    everCards,
    currentCards,
    css = "",
  }: { data: BestsPageData; slots: BestsSlots; everCards: string[]; currentCards: string[]; css?: string } =
    $props();

  // Grid from bests.xml: the first three cards of each section sit on their own row.
  const cell = (index: number) => ({
    left: index < 3 ? 350 + index * 350 : ((index - 3) % 4) * 350,
    top: index < 3 ? 0 : (Math.trunc((index - 3) / 4) + 1) * 120,
  });

  const digits = $derived(String(data.user.dxRating).split(""));
  const digits2 = $derived(String(data.player2?.dxRating ?? "").split(""));
  const coopHeader = $derived(data.tags.includes("coop"));
  const bold = "BoldLatin, BoldCJK, BoldFallback";
  const heavy = "HeavyLatin, HeavyCJK, HeavyFallback";

  const totalRating = $derived(data.everRating + data.currentRating);
  const best = $derived(data.tags.includes("best"));
  const old = $derived(data.tags.includes("old"));
  const common = $derived(data.tags.includes("common"));

  const titleText = $derived.by(() => {
    if (best) return "评分对象曲目（全最佳）";
    const byTag: [string, string][] = [
      ["old", "评分对象曲目（旧版）"],
      ["steal", "评分对象曲目（偷师）"],
      ["coop", "评分对象曲目（合作）"],
      ["dx_score", "DX分数达成率评分对象曲目（准度b50）"],
      ["fit_level", "拟合难度评分对象曲目"],
      ["lock", "评分对象曲目（按锁血筛选）"],
      ["rank", "评分对象曲目（按评级筛选）"],
      ["std_dev", "成绩标准差评分对象曲目（个人差b50）"],
      ["dx_star", "评分对象曲目（按DX分数评级筛选）"],
      ["sun", "评分对象曲目（按寸止筛选）"],
    ];
    if (data.tags.includes("combo")) {
      if (data.condition === "AllPerfect") return "评分对象曲目（按完美无缺筛选）";
      if (data.condition === "FullCombo") return "评分对象曲目（按全连击筛选）";
    }
    for (const [tag, text] of byTag) if (data.tags.includes(tag)) return text;
    return "评分对象曲目";
  });

  const ratingMismatch = $derived(common && !data.user.mayMasked && data.user.dxRating !== totalRating);
</script>

{@html `<style>${css}</style>`}

<div class="page">
  {#if slots.background}
    <div class="abs" style="left:0;top:0;width:1440px;height:2560px">
      {#if slots.background.html}
        {@html slots.background.html}
      {:else}
        <img src={slots.background.src} width="1440" height="2560" alt="" />
      {/if}
    </div>
  {/if}

  {#if slots.frame}<img class="abs" style="left:48px;top:45px" src={slots.frame.src} width={slots.frame.width} height={slots.frame.height} alt="" />{/if}

  <!-- common header -->
  <div class="abs" style="left:76px;top:49px">
    {#if coopHeader && data.player2}
      {#if slots.plate}<img class="abs" style="left:0;top:20px" src={slots.plate.src} width={slots.plate.width} height={slots.plate.height} alt="" />{/if}
      {#if slots.plate2}<img class="abs" style="left:0;top:155px" src={slots.plate2.src} width={slots.plate2.width} height={slots.plate2.height} alt="" />{/if}
      {#if slots.sideIcon0}<img class="abs" style="left:9px;top:27px" src={slots.sideIcon0.src} width={slots.sideIcon0.width} height={slots.sideIcon0.height} alt="" />{/if}
      {#if slots.sideIcon1}<img class="abs" style="left:9px;top:162px" src={slots.sideIcon1.src} width={slots.sideIcon1.width} height={slots.sideIcon1.height} alt="" />{/if}
      {#if slots.namebase}
        <img class="abs" style="left:106px;top:58px" src={slots.namebase.src} width={slots.namebase.width} height={slots.namebase.height} alt="" />
        <img class="abs" style="left:106px;top:193px" src={slots.namebase.src} width={slots.namebase.width} height={slots.namebase.height} alt="" />
      {/if}
      {#if slots.ratingRank}<img class="abs" style="left:104px;top:23px" src={slots.ratingRank.src} width={slots.ratingRank.width} height={slots.ratingRank.height} alt="" />{/if}
      {#if slots.ratingRank2}<img class="abs" style="left:104px;top:158px" src={slots.ratingRank2.src} width={slots.ratingRank2.width} height={slots.ratingRank2.height} alt="" />{/if}
      {#if slots.titleBackdrop}<img class="abs" style="left:103px;top:96px" src={slots.titleBackdrop.src} width={slots.titleBackdrop.width} height={slots.titleBackdrop.height} alt="" />{/if}
      {#if slots.titleBackdrop2}<img class="abs" style="left:103px;top:231px" src={slots.titleBackdrop2.src} width={slots.titleBackdrop2.width} height={slots.titleBackdrop2.height} alt="" />{/if}

      <div class="abs" style="left:113px;top:69px;max-width:168px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:MediumLatin, MediumCJK, MediumFallback;font-size:21px;color:#000">
        {data.user.name}
      </div>
      <div class="abs" style="left:113px;top:204px;max-width:168px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:MediumLatin, MediumCJK, MediumFallback;font-size:21px;color:#000">
        {data.player2.name}
      </div>

      <div class="abs" style="left:256px;top:27px;transform:translateX(-100%)">
        <div style="display:flex;gap:2.25px">
          {#each digits as digit}
            <span style="font-family:RobinEbLatin;font-size:17px;color:#FFCB01;-webkit-text-stroke:1px #000">{digit}</span>
          {/each}
        </div>
      </div>
      <div class="abs" style="left:256px;top:162px;transform:translateX(-100%)">
        <div style="display:flex;gap:2.25px">
          {#each digits2 as digit}
            <span style="font-family:RobinEbLatin;font-size:17px;color:#FFCB01;-webkit-text-stroke:1px #000">{digit}</span>
          {/each}
        </div>
      </div>

      <div class="abs" style="left:234px;top:103px;transform:translateX(-50%);max-width:248px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;font-family:{heavy};font-size:15px;color:#FFF;-webkit-text-stroke:1.25px #000">
        {data.user.title}
      </div>
      <div class="abs" style="left:234px;top:238px;transform:translateX(-50%);max-width:248px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;font-family:{heavy};font-size:15px;color:#FFF;-webkit-text-stroke:1.25px #000">
        {data.player2.title}
      </div>

      {#if slots.classRank}<img class="abs" style="left:267px;top:0" src={slots.classRank.src} width={slots.classRank.width} height={slots.classRank.height} alt="" />{/if}
      {#if slots.classRank2}<img class="abs" style="left:267px;top:135px" src={slots.classRank2.src} width={slots.classRank2.width} height={slots.classRank2.height} alt="" />{/if}
      {#if slots.gradeRank}<img class="abs" style="left:281px;top:61px" src={slots.gradeRank.src} width={slots.gradeRank.width} height={slots.gradeRank.height} alt="" />{/if}
      {#if slots.gradeRank2}<img class="abs" style="left:281px;top:196px" src={slots.gradeRank2.src} width={slots.gradeRank2.width} height={slots.gradeRank2.height} alt="" />{/if}
    {:else}
      {#if slots.plate}<img class="abs" style="left:0;top:20px" src={slots.plate.src} width={slots.plate.width} height={slots.plate.height} alt="" />{/if}
      {#if slots.icon}<img class="abs" style="left:9px;top:27px" src={slots.icon.src} width={slots.icon.width} height={slots.icon.height} alt="" />{/if}
      {#if slots.namebase}<img class="abs" style="left:106px;top:58px" src={slots.namebase.src} width={slots.namebase.width} height={slots.namebase.height} alt="" />{/if}
      {#if slots.ratingRank}<img class="abs" style="left:104px;top:23px" src={slots.ratingRank.src} width={slots.ratingRank.width} height={slots.ratingRank.height} alt="" />{/if}
      {#if slots.titleBackdrop}<img class="abs" style="left:103px;top:96px" src={slots.titleBackdrop.src} width={slots.titleBackdrop.width} height={slots.titleBackdrop.height} alt="" />{/if}

      <div class="abs" style="left:113px;top:69px;max-width:168px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:MediumLatin, MediumCJK, MediumFallback;font-size:21px;color:#000">
        {data.user.name}
      </div>

      <div class="abs" style="left:256px;top:27px;transform:translateX(-100%)">
        <div style="display:flex;gap:2.25px">
          {#each digits as digit}
            <span style="font-family:RobinEbLatin;font-size:17px;color:#FFCB01;-webkit-text-stroke:1px #000">{digit}</span>
          {/each}
        </div>
      </div>

      <div class="abs" style="left:234px;top:103px;transform:translateX(-50%);max-width:248px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;font-family:{heavy};font-size:15px;color:#FFF;-webkit-text-stroke:1.25px #000">
        {data.user.title}
      </div>

      {#if slots.classRank}<img class="abs" style="left:267px;top:0" src={slots.classRank.src} width={slots.classRank.width} height={slots.classRank.height} alt="" />{/if}
      {#if slots.gradeRank}<img class="abs" style="left:281px;top:61px" src={slots.gradeRank.src} width={slots.gradeRank.width} height={slots.gradeRank.height} alt="" />{/if}
    {/if}
  </div>

  <!-- detailed rating background -->
  {#if data.tags.includes("anime") && slots.ratingBase}<img class="abs" style="left:27px;top:492px" src={slots.ratingBase.src} width={slots.ratingBase.width} height={slots.ratingBase.height} alt="" />{/if}

  <!-- detailed rating -->
  <div class="abs" style="left:287px;top:524px;transform:translateX(-50%);white-space:nowrap;display:flex;align-items:flex-start">
    <span style="font-family:{bold};font-size:27px;color:#4B4D8A">{data.everRating}</span
    ><span style="font-family:{bold};font-size:19px;color:#4B4D8A">{best ? "B35" : "最佳"}</span
    ><span style="font-family:{bold};font-size:27px;color:#4B4D8A">+{data.currentRating}</span
    ><span style="font-family:{bold};font-size:19px;color:#4B4D8A">{best ? "B15" : "新曲"}</span
    >{#if old}<span style="font-family:{bold};font-size:27px;color:#4B4D8A">+2100</span
      ><span style="font-family:{bold};font-size:19px;color:#4B4D8A">段位</span
      ><span style="font-family:{bold};font-size:27px;color:#4B4D8A">=@{totalRating + 2100}</span
    >{:else}<span style="font-family:{bold};font-size:27px;color:#4B4D8A">={totalRating}</span
    >{/if}
  </div>

  <!-- type title -->
  <div class="abs" style="left:720px;top:717px;transform:translateX(-50%);white-space:nowrap;font-family:{bold};font-size:32px;color:#006D67">
    {titleText}
  </div>

  <!-- prober status -->
  {#if common}
    {#if data.user.mayMasked}
      {#if slots.proberStatus}<img class="abs" style="left:1013px;top:69px" src={slots.proberStatus.src} width={slots.proberStatus.width} height={slots.proberStatus.height} alt="" />{/if}
      {#if slots.descBase}<img class="abs" style="left:574px;top:492px" src={slots.descBase.src} width={slots.descBase.width} height={slots.descBase.height} alt="" />{/if}
      <div class="abs" style="left:834px;top:521px;transform:translateX(-50%);font-family:{bold};font-size:27px;color:#4B4D8A;white-space:nowrap">
        查分器可能启用了掩码
      </div>
    {:else if ratingMismatch}
      {#if slots.proberStatus}<img class="abs" style="left:1013px;top:69px" src={slots.proberStatus.src} width={slots.proberStatus.width} height={slots.proberStatus.height} alt="" />{/if}
      {#if slots.descBase}<img class="abs" style="left:574px;top:492px" src={slots.descBase.src} width={slots.descBase.width} height={slots.descBase.height} alt="" />{/if}
      <div class="abs" style="left:834px;top:521px;transform:translateX(-50%);font-family:{bold};font-size:27px;color:#4B4D8A;white-space:nowrap">
        DX评分与评分对象曲目不匹配
      </div>
    {:else if slots.proberStatus}
      <img class="abs" style="left:1013px;top:69px" src={slots.proberStatus.src} width={slots.proberStatus.width} height={slots.proberStatus.height} alt="" />
    {/if}
  {:else if slots.proberStatus}
    <img class="abs" style="left:1013px;top:69px" src={slots.proberStatus.src} width={slots.proberStatus.width} height={slots.proberStatus.height} alt="" />
  {/if}

  <!-- prober status/icon of the second player (coop header hardcodes `on`) -->
  {#if coopHeader && slots.proberStatus2}<img class="abs" style="left:1013px;top:120px" src={slots.proberStatus2.src} width={slots.proberStatus2.width} height={slots.proberStatus2.height} alt="" />{/if}

  {#if slots.proberIcon}<img class="abs" style="left:1015px;top:71px" src={slots.proberIcon.src} width={slots.proberIcon.width} height={slots.proberIcon.height} alt="" />{/if}
  {#if coopHeader && slots.proberIcon2}<img class="abs" style="left:1015px;top:122px" src={slots.proberIcon2.src} width={slots.proberIcon2.width} height={slots.proberIcon2.height} alt="" />{/if}

  <!-- level suggestion -->
  {#if data.levelSeg && slots.levelSuggestion}
    <img class="abs" style="left:76px;top:200px" src={slots.levelSuggestion.src} width={slots.levelSuggestion.width} height={slots.levelSuggestion.height} alt="" />
    {#each [[data.levelSeg.everMax, 73], [data.levelSeg.everMin, 113], [data.levelSeg.currentMax, 178], [data.levelSeg.currentMin, 218]] as [value, top]}
      <div class="abs" style="left:76px;top:200px;width:368px;text-align:center">
        <div class="abs" style="left:184px;top:{top}px;transform:translateX(-50%);font-family:{bold};font-size:30px;color:#FFF">{value}</div>
      </div>
    {/each}
    {#each Array.from({ length: 16 }, (_, idx) => idx) as idx}
      {@const row = Math.trunc(idx / 4)}
      {@const col = idx % 4}
      {@const baseRating = (row === 0 ? data.levelSeg.everMax : 0) + (row === 1 ? data.levelSeg.everMin : 0) + (row === 2 ? data.levelSeg.currentMax : 0) + (row === 3 ? data.levelSeg.currentMin : 0)}
      {@const coef = [100.5 * 0.224, 100 * 0.216, 99.5 * 0.211, 99 * 0.208][col]}
      {@const threshold = Math.ceil(((baseRating + (row % 2 > 0 ? 1 : 0)) / coef) * 10) / 10}
      <div class="abs" style="left:{76 + 304 + col * 120}px;top:{200 + 73 + Math.trunc(row / 2) * 105 + (row % 2) * 40}px;transform:translateX(-50%);font-family:{bold};font-size:30px;color:#FFF">
        {threshold >= 1 && threshold <= 15 ? threshold.toFixed(1) : "-----"}
      </div>
    {/each}
  {/if}

  {#if slots.frameOutline}<img class="abs" style="left:40px;top:36px" src={slots.frameOutline.src} width={slots.frameOutline.width} height={slots.frameOutline.height} alt="" />{/if}

  <!-- ever records -->
  <div class="abs" style="left:25px;top:796px">
    {#each everCards as card, index}
      {@const at = cell(index)}
      <div class="abs" style="left:{at.left}px;top:{at.top}px;width:1000px;height:490px;transform:scale(0.34);transform-origin:top left">
        {@html card}
      </div>
    {/each}
  </div>

  <!-- current records -->
  <div class="abs" style="left:25px;top:1986px">
    {#each currentCards as card, index}
      {@const at = cell(index)}
      <div class="abs" style="left:{at.left}px;top:{at.top}px;width:1000px;height:490px;transform:scale(0.34);transform-origin:top left">
        {@html card}
      </div>
    {/each}
  </div>

  <div class="abs" style="left:1424px;top:2512px;transform:translateX(-100%);opacity:0.5;text-align:right;font-family:{heavy};font-size:16px;color:#7f7f7f;white-space:nowrap">
    <div>{data.version}</div>
    <div>{data.now}</div>
  </div>
</div>

<style>
  .page {
    position: relative;
    width: 1440px;
    height: 2560px;
    overflow: hidden;
    background: #cfeaf7;
  }

  .abs {
    position: absolute;
  }
</style>
