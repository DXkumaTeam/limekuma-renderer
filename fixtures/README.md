# Fixtures

Valid request bodies for every render endpoint, shared by `scripts/smoke.ts`
and the bot's contract tests. Placeholder `example.invalid` URLs exercise the
download fallbacks; `maimai` / `1234` exist as local resources.

| File                              | Endpoint                    | Expected |
| --------------------------------- | --------------------------- | -------- |
| `record-card.json`                | `POST /render/record-card`  | 200 JPEG |
| `record-card-anime.json`          | `POST /render/record-card`  | 200 GIF  |
| `score-list.json`                 | `POST /render/score-list`   | 200 JPEG |
| `bests.json`                      | `POST /render/bests`        | 200 JPEG |
| `bests-coop.json`                 | `POST /render/bests`        | 200 JPEG |
| `bests-coop-missing-player2.json` | `POST /render/bests`        | 400      |
| `chart-sheet.json`                | `POST /render/chart-sheet`  | 200 JPEG |
| `record-sheet.json`               | `POST /render/record-sheet` | 200 JPEG |
| `theory-sheet.json`               | `POST /render/theory-sheet` | 200 JPEG |
| `chart-sheet-missing-index.json`  | `POST /render/chart-sheet`  | 400      |

All render calls need `X-Render-Key` and `X-Schema-Version: 1`.
