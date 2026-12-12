# Fixtures

Valid request bodies for every render endpoint, shared by `scripts/smoke.ts`
and the bot's contract tests. Placeholder `example.invalid` URLs exercise the
download fallbacks; `maimai` / `1234` exist as local resources.

| File                              | Endpoint                                 | Expected |
| --------------------------------- | ---------------------------------------- | -------- |
| `record-card.json`                | `POST /render/record-card`               | 200 JPEG |
| `record-card-anime.json`          | `POST /render/record-card`               | 200 GIF  |
| `score-list.json`                 | `POST /render/score-list`                | 200 JPEG |
| `bests.json`                      | `POST /render/bests`                     | 200 JPEG |
| `bests-coop.json`                 | `POST /render/bests`                     | 200 JPEG |
| `bests-coop-missing-player2.json` | `POST /render/bests`                     | 400      |
| `chart-sheet.json`                | `POST /render/chart-sheet`               | 200 JPEG |
| `record-sheet.json`               | `POST /render/record-sheet`              | 200 JPEG |
| `theory-sheet.json`               | `POST /render/theory-sheet`              | 200 JPEG |
| `chart-sheet-missing-index.json`  | `POST /render/chart-sheet`               | 400      |
| `menu-poster.json`                | `POST /render/menu-poster`               | 501      |
| `setting-picker.json`             | `POST /render/setting-picker`            | 200      |
| `setting-picker-many.json`        | `POST /render/setting-picker` (25 items) | 200      |
| `gallery-caption.json`            | `POST /render/gallery-caption`           | 200      |
| `queue-panel.json`                | `POST /render/queue-panel`               | 501      |
| `wordle-board.json`               | `POST /render/wordle-board`              | 501      |
| `wordle-rank.json`                | `POST /render/wordle-rank`               | 501      |
| `check-report.json`               | `POST /render/check-report`              | 501      |
| `uptime-chart.json`               | `POST /render/uptime-chart`              | 501      |
| `cover-crop.json`                 | `POST /render/cover-crop`                | 200      |

The remaining new-endpoint fixtures validate against `openapi.yaml` but return
501 until those renderers land. All render calls need `X-Render-Key` and `X-Schema-Version: 1`.
