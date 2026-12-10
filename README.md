# limekuma-renderer

迪拉熊Bot 的图片渲染服务（酸橙熊熊拆分后的渲染侧）。

- Bun + Svelte SSR + [Takumi](https://github.com/kane50613/takumi) 输出 JPEG 静帧 / GIF 帧动画。
- 契约以 [`openapi.yaml`](openapi.yaml)（3.1）为唯一源：TS 类型与调用方客户端均由它生成，运行时严格校验，`GET /openapi.json` 提供文档。
- 调用方（[dxkuma-bot](https://github.com/DXKumaTeam/dxkuma-bot)）自己编排取数与渲图；数据服务为 [lemonkuma](https://github.com/DXKumaTeam/lemonkuma)（柠檬熊熊）。

## 端点

| 路径                                 | 用途                                        |
| ------------------------------------ | ------------------------------------------- |
| `POST /render/record-card`           | 单张成绩卡                                  |
| `POST /render/score-list`            | 成绩列表页                                  |
| `POST /render/bests`                 | 评分对象页（`coop`/`steal` 时带 `player2`） |
| `POST /render/chart-sheet`           | 谱面信息图（全难度，含宴会变体）            |
| `POST /render/record-sheet`          | 乐曲成绩信息图（全难度，含宴会变体）        |
| `POST /render/theory-sheet`          | 单难度理论分图（损失表由本服务用分数现算）  |
| `GET /healthz` · `GET /openapi.json` | 健康检查 / 契约文档                         |

输出格式隐式：页面含帧序列即 GIF，否则 JPEG。

## 开发

```sh
bun install
RENDER_KEY=dev bun run serve          # 127.0.0.1:5001
RENDER_KEY=dev bun run smoke          # 对运行中实例做冒烟
bun run check                         # tsc
bun run types                         # openapi.yaml → src/api-types.ts
bun run selftest                      # 帧时间轴自检（需要资源树）
```

环境变量：`PORT`、`HOST`、`RENDER_KEY`、`RESOURCES_ROOT`、`FRAMES_ROOT`、`CACHE_ROOT`。

## 部署

`Dockerfile` / `compose.yaml`：容器以非 root 运行，仅映射 `127.0.0.1`，资源与缓存挂卷，资源以 rsync 滚动更新。镜像由 CI 推送 `ghcr.io/dxkumateam/limekuma-renderer`。

## 许可

[AGPL-3.0-or-later](LICENSE)。
