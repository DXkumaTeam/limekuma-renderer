import { renderHtml } from "../../src/font-face";
const png = await renderHtml(
  `<svg width="200" height="100"><rect width="200" height="100" fill="#222"/><polyline points="0,100 100,0 200,50" stroke="#f00" stroke-width="3" fill="none"/></svg>`,
  [],
  { width: 200, height: 100, format: "png" },
);
await Bun.write("artifacts/preview/svgtest.png", png);
console.log("ok");
