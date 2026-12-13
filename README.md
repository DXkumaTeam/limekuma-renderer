# limekuma-renderer

迪拉熊Bot 的图片渲染服务（酸橙熊熊拆分后的渲染侧）。

- Bun + Svelte SSR + [Takumi](https://github.com/kane50613/takumi) 输出 JPEG 静帧 / GIF 帧动画。
- 契约以 [`openapi.yaml`](openapi.yaml)（3.1）为唯一源：TS 类型与调用方客户端均由它生成，运行时严格校验，`GET /openapi.json` 提供文档。
- 调用方（[dxkuma-bot](https://github.com/DXKumaTeam/dxkuma-bot)）自己编排取数与渲图；数据服务为 [lemonkuma](https://github.com/DXKumaTeam/lemonkuma)（柠檬熊熊）。

## 端点

| 路径                                 | 用途                                                                                                              |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `POST /render/record-card`           | 单张成绩卡                                                                                                        |
| `POST /render/score-list`            | 成绩列表页                                                                                                        |
| `POST /render/bests`                 | 评分对象页（`coop`/`steal` 时带 `player2`）                                                                       |
| `POST /render/chart-sheet`           | 谱面信息图（全难度，含宴会变体）                                                                                  |
| `POST /render/record-sheet`          | 乐曲成绩信息图（全难度，含宴会变体）                                                                              |
| `POST /render/theory-sheet`          | 单难度理论分图（损失表由本服务用分数现算）                                                                        |
| `POST /render/menu-poster`           | 菜单 / 功能页横幅（群聊 / 私聊变体）                                                                              |
| `POST /render/gallery-caption`       | 图库缩略图 + 编号 + 点赞数（NSFW 角标）                                                                           |
| `POST /render/cover-crop`            | 猜歌封面局部块（按原图坐标拼回）                                                                                  |
| `POST /render/setting-picker`        | 姓名框 / 背景 / 头像选择格（选中高亮）                                                                            |
| `POST /render/menu-poster` 等六端点  | 契约已定，渲染待实现（501）：menu-poster / queue-panel / wordle-board / wordle-rank / check-report / uptime-chart |
| `GET /healthz` · `GET /openapi.json` | 健康检查 / 契约文档                                                                                               |

输出格式隐式：页面含帧序列即 GIF，否则 JPEG。大面积动画页最多按 8 fps 采样以控制编码耗时。

## 开发

```sh
bun install
RENDER_KEY=dev TEMPLATES_ROOT=../limekuma-renderer-templates bun run serve   # 127.0.0.1:5001
RENDER_KEY=dev bun run smoke          # 对运行中实例做冒烟
bun run check                         # tsc
bun run types                         # openapi.yaml → src/api-types.ts
bun run selftest                      # 帧时间轴自检（需要资源树）
TEMPLATES_ROOT=../limekuma-renderer-templates bun run check:templates  # 空资源树编译+渲染全部模板
bun run bench                         # 页面构建/渲染耗时与 RSS（TAGS=anime 走动画）
bun run perf:check                    # 合成资源上的性能看门狗（CI 同款，超阈值 warning）
bun run optimize-frames               # 帧序列无损重压，>1080px 自动缩放（--dry 预览）
```

环境变量：`PORT`、`HOST`、`RENDER_KEY`、`RESOURCES_ROOT`、`FRAMES_ROOT`、`CACHE_ROOT`、`TEMPLATES_ROOT`（必填）。

## 契约消费物

- `fixtures/`：每个端点的合法样例与 400 反例，冒烟直接加载，供 bot 契约测试复用。
- `clients/python/`：由 openapi-python-client 0.30.0 按 `.openapi-python-client.json` 生成（httpx2，字节返回走 `response.content`）；重新生成见 `bun run client:gen`。

## 模板

页面组件只从 [limekuma-renderer-templates](https://github.com/DXKumaTeam/limekuma-renderer-templates) 运行时挂载加载：镜像内不含 `.svelte`，`TEMPLATES_ROOT` 必须指向挂载目录，缺文件即请求失败、`/healthz` 的 `templates` 为 false。与资源同样 rsync 滚动，不钉标签。模板里的相对 import 先找模板仓、找不到回退渲染器 `src/`，因此可复用 `fraction.ts` 等模块。插槽预处理也归模板：同名 `<组件>.slots.ts` 导出 `slots(data, ctx)`，`ctx` 负责资源树、下载缓存与帧序列，缺文件即空插槽。模板仓是私有仓；渲染器 CI 不跨仓 checkout，改用仓库内 `test-templates/` 的最小桩跑编译检查与镜像冒烟，真实模板由模板仓 CI 校验。

## 资源布局

不解析任何清单文件，目录名即命名空间：

- 静态图：`RESOURCES_ROOT/<Namespace>/<key>.png`（如 `Global/namebase.png`）。
- 帧序列：`FRAMES_ROOT/<Namespace>/<key>/manifest.json` 加 `0000.png`…，由 `bun run scripts/export-frames.ts` 从动图导出；导出后跑 `bun run optimize-frames`（无损重压，背景帧超 1080px 时缩放）；有序列用动画，没有则回退同名静态图。
- 下载缓存：`CACHE_ROOT/<kind 小写>/<sha1>.<ext>`；帧、头像、曲绘、铭牌无 URL 时按 id 回退此目录。

图片不以 base64 内嵌 HTML，而是以 `res://` 键引用并通过 Takumi 的 `images` 参数传原始字节（进程内按 mtime 缓存，`bun run scripts/bench.ts bests` 可复现前后差异）；一页 25 帧 1440×2560 背景的 HTML 因此从 ~53MB 降到 ~20KB。

旧版 `Resources.xml` 命名空间清单、`*.frames` 目录后缀均已废弃；字体 `@font-face` 规则随模板仓的 `fonts.css` 分发（URL 相对资源根），渲染前由 `prepare()` 读盘加载。

## 部署

镜像只读运行（非 root、cap-drop ALL、no-new-privileges、`/tmp` 与缓存为 tmpfs/卷），CI 先构建并以同样加固参数起容器冒烟（healthz、openapi、401、一次 JPEG 渲染）再推送多架构（amd64/arm64）镜像到 `ghcr.io/dxkumateam/limekuma-renderer`；tag 为 `latest` 与提交 sha，回滚用 sha。

```sh
bun run optimize-frames                  # 资源同步前：帧无损重压，>1080px 背景缩放
rsync -a --delete ../resources/ <host>:/srv/limekuma/resources/
rsync -a --delete ../limekuma-renderer-templates/ <host>:/srv/limekuma/templates/
docker build -t ghcr.io/dxkumateam/limekuma-renderer:local .   # 或直接拉取 CI 镜像
TAG=local RENDER_KEY=... docker compose up -d                  # 生产用 CI 的 sha tag
```

`resources` 与 `templates` 以 rsync 滚动、只读挂载，不钉版本；`cache` 可写。`/healthz` 返回 `resources`/`frames`/`cache`/`templates` 四个可达性字段，任一为 false 先查挂载。SIGTERM 会停机，compose 的 `init` 负责转发信号。

## 许可

[LGPL-3.0-or-later](LICENSE)。
