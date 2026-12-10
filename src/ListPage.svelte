<script lang="ts">
  /**
 * Score-list page, ported from Layouts/list.xml and its header modules.
 *
 * Cards arrive pre-rendered (see render-list.ts) because each one is its own
 * frame-sequence document; this component owns the page chrome, the grid and
 * the header only.
 */
  import type { Slot } from "./card-types";
  import type { ListPageData, PageSlots } from "./page-types";


  let { data, slots, cards, css = "" }: { data: ListPageData; slots: PageSlots; cards: string[]; css?: string } =
    $props();

  // Grid from list.xml: the first three cards sit on their own row.
  const cell = (index: number) => ({
    left: index < 3 ? 350 + index * 350 : ((index - 3) % 4) * 350,
    top: index < 3 ? 0 : (Math.trunc((index - 3) / 4) + 1) * 120,
  });

  const digits = $derived(String(data.user.dxRating).split(""));
  const bold = "BoldLatin, BoldCJK, BoldFallback";
  const heavy = "HeavyLatin, HeavyCJK, HeavyFallback";
</script>

{@html `<style>${css}</style>`}

<div class="page">
  {#if slots.background}<img class="bg" src={slots.background.src} width="1440" height="2560" alt="" />{/if}

  {#if data.tags.includes("level")}
    {#if slots.frame}<img class="abs" style="left:48px;top:45px" src={slots.frame.src} width={slots.frame.width} height={slots.frame.height} alt="" />{/if}
    {#if slots.level}<img class="abs" style="left:695px;top:25px" src={slots.level.src} width={slots.level.width} height={slots.level.height} alt="" />{/if}

    <div class="abs" style="left:140px;top:250px;display:flex">
      {#each data.rankCounts as count}
        <div style="width:120px;text-align:center;font-family:{bold};font-size:20px;color:{count >= data.totalCount ? "#F8B32A" : "#354AA4"}">{count}/{data.totalCount}</div>
      {/each}
    </div>
    <div class="abs" style="left:149px;top:340px;display:flex">
      {#each data.comboCounts as count}
        <div style="width:102px;text-align:center;font-family:{bold};font-size:20px;color:{count >= data.totalCount ? "#F8B32A" : "#354AA4"}">{count}/{data.totalCount}</div>
      {/each}
    </div>
  {:else if slots.frame}
    <img class="abs" style="left:48px;top:45px" src={slots.frame.src} width={slots.frame.width} height={slots.frame.height} alt="" />
  {/if}

  <!-- common header -->
  <div class="abs" style="left:76px;top:49px">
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
  </div>

  <div class="abs" style="left:256px;top:815px;transform:translateX(-50%);font-family:{heavy};font-size:70px;color:#354AA4;white-space:nowrap">
    {data.pageNumber} / {data.totalPages}
  </div>

  {#if data.user.mayMasked}
    {#if slots.proberStatus}<img class="abs" style="left:1011px;top:407px" src={slots.proberStatus.src} width={slots.proberStatus.width} height={slots.proberStatus.height} alt="" />{/if}
    {#if slots.descBase}<img class="abs" style="left:574px;top:492px" src={slots.descBase.src} width={slots.descBase.width} height={slots.descBase.height} alt="" />{/if}
    <div class="abs" style="left:834px;top:528px;transform:translateX(-50%);font-family:{bold};font-size:27px;color:#4B4D8A;white-space:nowrap">
      查分器可能启用了掩码
    </div>
  {:else if slots.proberStatus}
    <img class="abs" style="left:1013px;top:407px" src={slots.proberStatus.src} width={slots.proberStatus.width} height={slots.proberStatus.height} alt="" />
  {/if}

  {#if slots.proberIcon}<img class="abs" style="left:1015px;top:411px" src={slots.proberIcon.src} width={slots.proberIcon.width} height={slots.proberIcon.height} alt="" />{/if}
  {#if slots.frameOutline}<img class="abs" style="left:40px;top:36px" src={slots.frameOutline.src} width={slots.frameOutline.width} height={slots.frameOutline.height} alt="" />{/if}

  <!-- records -->
  <div class="abs" style="left:25px;top:800px">
    {#each cards as card, index}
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

  .bg {
    position: absolute;
    inset: 0;
    width: 1440px;
    height: 2560px;
  }

  .abs {
    position: absolute;
  }
</style>
