# Renderer API design (confirmed 2026-12-10)

Confirmed by 予纾 through a full decision interview. This file is the checklist M2 is built against; see git history of the interview for rationale.

## Topology

- The .NET service retires entirely. KumaBot orchestrates: it fetches data from Lemonkuma (data service), then calls this renderer, then delivers the bytes.
- Only client is dxkuma-bot. Old gRPC contract retires.
- Mask policy lives in Lemonkuma (`MASKED`); the renderer never sees credentials.

## Transport

- Local HTTP on `127.0.0.1`, `X-Render-Key` shared secret (env `RENDER_KEY`), `/healthz` and `/openapi.json` exempt.
- `X-Request-Id` accepted and echoed; JSON line logs; errors carry `request_id`.
- Request bodies are strictly validated against `openapi.yaml` (400 `INVALID_ARGUMENT` with JSON path). 2 MB body limit.
- Contract is schema-first: `openapi.yaml` (3.1) is the only source; TS types and the bot Python client are generated from it. CI diffs generated types and runs fixture checks against a live instance.
- `X-Schema-Version: 1` header on render calls.

## Endpoints

| Path                           | Purpose                                                            |
| ------------------------------ | ------------------------------------------------------------------ |
| `POST /render/record-card`     | one score card                                                     |
| `POST /render/score-list`      | score list page                                                    |
| `POST /render/bests`           | rating-object page (bests), optional `player2` when `coop`/`steal` |
| `POST /render/chart-sheet`     | song chart information sheet (all difficulties, utage variant)     |
| `POST /render/record-sheet`    | score information sheet (all difficulties, utage variant)          |
| `POST /render/theory-sheet`    | theoretical-score sheet for one difficulty; losses computed here   |
| `POST /render/menu-poster`     | menu/feature poster (contract fixed, rendering pending 501)        |
| `POST /render/setting-picker`  | frame/plate/icon option grid (pending 501)                         |
| `POST /render/gallery-caption` | gallery thumbnail + number + likes (pending 501)                   |
| `POST /render/queue-panel`     | arcade queue panel (pending 501)                                   |
| `POST /render/wordle-board`    | song-guessing board (pending 501)                                  |
| `POST /render/wordle-rank`     | song-guessing leaderboard (pending 501)                            |
| `POST /render/check-report`    | score legality report (pending 501)                                |
| `POST /render/uptime-chart`    | latency chart (pending 501)                                        |
| `POST /render/cover-crop`      | song cover crop hint (pending 501)                                 |
| `GET /healthz`                 | version + resource reachability                                    |

Output format is implicit: any frame sequence in the page → GIF sampled at the page gcd frame period (fps = 1000/gcd, cap 60; total frames cap 300; pages over 1.5 Mpx capped at 8 fps; `step-end` infinite loop); otherwise JPEG.

## Assets

- Every record carries `jacketUrl`; the user carries `iconUrl`/`plateUrl`/`frameUrl`. The renderer downloads to `CACHE_ROOT` on demand (in-flight dedupe, temp+rename, 404 → skip element), so the bot never touches the filesystem.
- Frame sequences are cached in memory keyed by (path, mtime) with startup warmup; manual rsync updates invalidate by mtime.
- Missing resource → element skipped, warning logged.

## Concurrency

- Animation renders limited to 2 concurrently; over the gate → 429 `BUSY`.
- Server timeouts: 60 s still, 150 s animation. Bot deadlines 30 s / 180 s.

## Errors

`{code, message, request_id, details?}`; business codes map 1:1 to the bot's existing texts:

`MASKED`→privacy text, `NOT_FOUND`→lookup text, `OUT_OF_RANGE`→page text, `UNAUTHENTICATED`→binding text; plus `BUSY`, `RENDER_FAILED`, `NOT_IMPLEMENTED`, `INVALID_ARGUMENT`, `INVALID_TAG`, `UPSTREAM_ERROR`.

## Deployment

Container `oven/bun`, non-root, fixed root `/app` (`/app/resources` volume, `/app/cache` volume), compose mapping only `127.0.0.1:PORT`. Images built and pushed to ghcr.io by CI; resources roll via manual rsync, no tag pinning. License `LGPL-3.0-or-later`.

## M2 order

1. Skeleton: server, error body, gate, cache, validation, healthz, smoke.
2. Existing pages over HTTP (record-card, score-list, bests) + coop double header (`coop_header.xml` port, `SideIcon` 0/1, 2p badge).
3. New info pages from the bot's PIL output as pixel spec (chart/record/theory sheets, song-wide chart arrays, utage variants, no player identity, theory table computed here).

## Out of scope here

Lemonkuma data surface (M1, owned elsewhere), bot-side changes (M3), .NET freezing/archive (M4).
