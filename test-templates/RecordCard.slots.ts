/** Stub factory: keep the anime tag driving a sequence so smoke still gets GIF. */
export const slots = (data: any, ctx: any) => {
  if (!data.tags?.includes("anime")) return {};
  return { background: ctx.sequence("RecordMax", data.difficulty === 5 ? "ReMaster" : "Master", "bg") };
};
