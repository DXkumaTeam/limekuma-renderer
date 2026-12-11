import { validate } from "../../src/validate";
const pairs: [string, string][] = [
  ["MenuPosterData", "menu-poster.json"],
  ["SettingPickerData", "setting-picker.json"],
  ["GalleryCaptionData", "gallery-caption.json"],
  ["QueuePanelData", "queue-panel.json"],
  ["WordleBoardData", "wordle-board.json"],
  ["WordleRankData", "wordle-rank.json"],
  ["CheckReportData", "check-report.json"],
  ["UptimeChartData", "uptime-chart.json"],
  ["CoverCropData", "cover-crop.json"],
];
let bad = 0;
for (const [schema, file] of pairs) {
  const body = JSON.parse(await Bun.file(new URL(`../../fixtures/${file}`, import.meta.url)).text());
  const errors = validate(schema, body);
  console.log(errors ? `FAIL ${file}: ${errors.join("; ")}` : `ok ${file}`);
  if (errors) bad++;
}
if (bad) process.exit(1);
