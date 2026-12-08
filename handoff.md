# funny-coll 工作交接

## 最新检查点

- GitHub Pages 上线预检（进行中）：目标为 `wangabing/funny-coll`，只发布公开安全的 Astro 产物。当前步骤：检查暂存范围、双路径构建与浏览器回归、远端和 `fun.xiaozhan.info`。暂存区含研究截图和本地工程资料，本轮不改暂存、不推送，先向用户报告预检。
- 首页命名与实机封面已完成：[本机首页](http://127.0.0.1:4329/)及子页用「俄罗斯方块」「魂斗罗」，分类为「经典小游戏」「街机动作」。本机封面是美版丛林第一关实机截图，保存在[卡带旁](README.md)；公开构建仍用原创插画。实际 Chromium 1366/320 px 验证了封面和两跳转，类型检查、根路径浏览器 19/19、启用本机卡带环境变量的静态构建通过，构建产物没有截图或本机端点。未部署。
- 首页封面 14 已完成：[落格](public/tetris-cover.svg)和[红白机](public/nes-cover.svg)两张原创 16:9 封面已接入[合集](http://127.0.0.1:4329/)；[条目清单](src/data/games.ts)要求每个游戏配置封面。实际开发地址的[桌面](replica/design/screens/catalog-covers-desktop.png)和[手机](replica/design/screens/catalog-covers-mobile.png)截图已复核；Astro 类型检查、两种构建、根路径 Chromium 19/19、Pages 前缀封面 1/1 通过，未改游戏或卡带，未部署。后续新增条目时按[组件约定](replica/design/components.md)提供独立封面。
- 红白机 11–13：[本机试玩美版《魂斗罗》](http://127.0.0.1:4329/contra/)已自动加载用户位于 `~/Documents/game/funny-coll-nes.wJDhCy` 的样本；重启命令见 [README](README.md)。[新 UI](replica/contra/build-screens/)有三档尺寸、全屏及实体按键反馈。类型检查通过、单测 8/8、根路径 Chromium 18/18、Pages 前缀 NES 5/5；在浏览器见原版标题和丛林首关，并检查输入及非零 PCM。两种公开构建都未发现卡带或本机入口，未部署。
- [引擎兼容矩阵](replica/contra/engine-matrix.md)：美版继续 JSNES 3.1.0，日版 Mapper 23、欧版 PAL 优先实测 Nestopia UE，FCEUmm 备选、Mesen CE 做桌面对照；三份卡带摘要匹配上游。未安装候选内核或测试 WASM 性能。下一步验证真机输入和扬声器、首关完整流程及日/欧候选；商用卡带未核实分发授权，不随公开站发布。
- 死机恢复已完成：按找游戏、查版本、测模拟器更新[资源指南](docs/game-resources.md)，另列网页玩法和授权素材入口。[七个本地样本](replica/contra/rom-source.md)均来自 GitHub 的 FC_ROMS 同一固定提交，无头 SHA-1 复验 7/7；17 个外链返回 HTTP 200，3 个内部链接有效。未新增下载或部署。下一步开发新小游戏时，从指南选目标并按接入清单核对版本、实玩和许可。
- 开发新小游戏时先查[资源指南](docs/game-resources.md)，按候选目录、在线对照、版本校验和模拟器测试选用资源。
- 「红白机」已完成最小可玩版：[本地试玩](http://127.0.0.1:4328/contra/)、[架构](replica/contra/architecture.md)、[构建记录](replica/contra/build-log.md)。JSNES 3.1.0 已用原创卡带验证 256×240 画面、双人键盘、触屏、暂停、重置和 PCM；可在本机载入 `.nes`，不上传或随站分发原作。
- [来源及版本表](replica/contra/rom-source.md)记录 YIKM 公开入口、KONAMI 版本和七个样本。与参考站的精确修订及 1:1 还原尚待对照。[原版调研](replica/contra/recon.md)与[功能矩阵](replica/contra/features.csv)独立保留。
- 当前工作：《落格》掌机外观与按键反馈已优化。实体键座与键帽分层、按键有下沉行程、增加内凹 LCD 和机壳细节；规则和键位不变。
- 当前阶段：`/replica-test` 本地 Chromium 验收完成，基线提交 `5c388a0`。上一轮开发地址因 Vite 预打包返回 504 导致无法启动，已修复；另修复键鼠焦点、未初始化状态和短屏布局，并按用户反馈向原版掌机布局靠近。
- 本地试玩：[合集](http://127.0.0.1:4328/) / [落格](http://127.0.0.1:4328/tetris/)。已验证保持开发服务运行时构建、刷新仍能玩；不要用旧的 4327 地址。
- 下一步：请用户用实际试玩设备确认；真机 Safari/Android 和音效仍待验。用户原先试玩的具体网址和失效动作尚不明确。确认后进入 `/replica-diff`，最后实际部署 Pages。测试命令见 [验收计划](replica/test-plan.md)。
- 长期要求：完整盘点并重建参考站的公开页面及功能，排除原网站联系方式、收款信息和推广等对方资料。按 clean-room 流程使用原创界面，不复制源码或未授权素材。
- 边界：只开发本站。正式 URL 为 `https://fun.xiaozhan.info/` 和 `/tetris/`；根域、`www`、`tool`、`lab` 不在本仓库范围。未推送发布或修改 DNS。

## 工作记录

| 日期 | 阶段 | 成果与验证 |
| --- | --- | --- |
| 2026-12-08 | 调研 | [报告](replica/recon.md)、[功能矩阵](replica/features.csv)、[参考截图](replica/screens/)。桌面和手机触屏模拟试玩；确认桌面暂停后刷新恢复、堆顶后重开。矩阵含 13 项首发必做，截图不发布。 |
| 2026-12-08 | 架构 | [架构文档](replica/architecture.md)。Astro + TypeScript 静态输出、GitHub Actions → Pages，无后端；用第三方 `tetris-toolkit@0.1.0`，已用发行包验证开局、移动、硬降、消行、续玩和重开。 |
| 2026-12-08 | 交接 | 用户要求每轮成果和任务写入文件，以便中断后恢复。已写入 [仓库指引](AGENTS.md)；今后每轮和每个关键检查点更新本文件。 |
| 2026-12-08 | 设计 | [组件规范](replica/design/components.md)、[设计变量](replica/design/tokens.json)、[本地组件预览](replica/design/index.html)。36 组对比度检查无 AA 失败；Playwright 验证桌面和两个手机尺寸的布局、触控、状态切换及键盘焦点。预览不运行方块规则，不发布。 |
| 2026-12-08 | 构建 | [构建记录](replica/build-log.md)、[功能矩阵](replica/features.csv)、[生产截图](replica/clone-screens/)。键盘/触屏完整游玩与续玩已验收；规则单测及桌面、手机 Chromium 测试通过。 |
| 2026-12-08 | 验收与修复 | [验收计划](replica/test-plan.md)、[问题与证据](replica/bugs.md)、[新版截图](replica/clone-screens/S01-mobile.png)。两条构建路径各 12/12，5 个规则用例通过；本机 WebKit 驱动在打开页面前出错，未代替真机验收。 |
| 2026-12-08 | 掌机 UI 打磨 | [桌面截图](replica/clone-screens/S01.png)、[手机截图](replica/clone-screens/S01-mobile.png)。根路径 Chromium 13/13、规则用例 5/5；新增键帽行程、释放和固定命中区域回归。实际试玩地址完成触屏开局和落块验证。 |
| 2026-12-08 | 魂斗罗调研 | [独立调研目录](replica/contra/)：4 个界面状态、7 条流程，另抽样 FC、街机、GBA、DOS、Flash。手机模拟见标题、关卡、工具菜单和三空槽；参考截图不发布。本轮无应用代码、部署或 DNS 变更。 |
| 2026-12-08 | NES 最小可玩版 | [构建记录](replica/contra/build-log.md)。单测 8/8、根路径浏览器 16/16、Pages 前缀 NES 3/3；另验证实际试玩 URL。未部署。 |
| 2026-12-08 | 卡带来源 | [来源核查](replica/contra/rom-source.md)。正式发行的北美 NES 版已确认；未找到官方独立 ROM 下载。本次仅核查资料和默认加载路径，未改播放器。 |
| 2026-12-08 | 卡带样本 | 第三方公开合集下载七个样本到本地临时目录，全部核对游戏数据 SHA-1；美版已看到原作首关开场，日版和欧版的兼容性边界见[来源核查](replica/contra/rom-source.md)。 |
| 2026-12-08 | 补充资源 | 核对在线试玩、中文目录和模拟器测试库三个入口，未新增下载；通用链接后续整理到[资源指南](docs/game-resources.md)。 |
| 2026-12-08 | 资源指南 | 将通用链接、版本核对和实际试玩验收步骤汇总到 [docs/game-resources.md](docs/game-resources.md)，README 提供入口；《魂斗罗》具体样本记录仍在独立文档。 |
| 2026-12-08 | 恢复与复核 | 按用户确认的断点补全[资源指南](docs/game-resources.md)，复验七份样本摘要和指南链接；误加的播放器 UI 改动已撤回，重建通过、现有 NES Chromium 测试 3/3，并重新生成原界面三张截图。 |
| 2026-12-08 | 红白机试玩 | [构建记录](replica/contra/build-log.md)、[引擎兼容矩阵](replica/contra/engine-matrix.md)。按用户确认的 11–13 需求完成窗口及按键、仅本机自动加载和按卡带版本选型；公开构建未引入卡带或新内核。 |
| 2026-12-08 | 首页封面 | [封面与布局约定](replica/design/components.md)、[浏览器回归](tests/browser/acceptance.spec.ts)。两张原创封面在 1366 px 和 390 px 开发预览正确渲染，320 px 防溢出及 Pages 前缀加载通过。 |
| 2026-12-08 | 首页文案与实机封面 | [条目清单](src/data/games.ts)、[本机配置](README.md)。替换公开名称与分类，本机显示丛林首关实机画面，静态构建继续使用原创图。 |

本文件保存在工作区；它不会自动提交或异地备份。重新进入任务时先看本节和工作树，再打开相应成果文件。
