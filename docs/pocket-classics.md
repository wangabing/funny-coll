# 贪吃蛇、扫雷与五子棋

2026-12-20 在[合集](../src/data/games.ts)增加三款小游戏。按经典规则独立实现，使用站内 SVG 封面、CSS、Canvas 和合成音效。三款共用[页面外壳](../src/components/ClassicGame.astro)和[控制逻辑](../src/classics/controls.ts)，不需要外部游戏包、账号或对局服务器。音效默认关闭。

| 入口 | 玩法 | 已验证 |
| --- | --- | --- |
| [贪吃蛇](../src/pages/snake/index.astro) `/snake/` | 20×14 格。用方向键、屏幕方向盘或滑动转向。三档速度，失焦暂停，浏览器保存最高分 | 直行吃果、暂停继续、撞墙结算、重开及刷新读取最高分 |
| [扫雷](../src/pages/minesweeper/index.astro) `/minesweeper/` | 9×9 埋 10 雷，12×12 埋 22 雷。首击及周围八格安全。右键、长按、F 键或插旗按钮标记 | 触雷、重开、按旗数翻开相邻格、胜局、难度切换与触屏插拔旗 |
| [五子棋](../src/pages/gomoku/index.astro) `/gomoku/` | 15 路自由规则。黑先，无禁手，连五及以上获胜。电脑按五格范围内的攻防机会选点。可同屏轮流落子 | 键盘落子、电脑应手、成对悔棋、双人黑棋连五、胜线及重开 |

## 复测

使用 Node 24，运行 `pnpm check` 和 `pnpm test`。发布构建使用下列仓库资源配置。分别以 `SITE_BASE=/` 和 `SITE_BASE=/funny-coll` 执行构建和浏览器测试。

```sh
export KOF97_PUBLISH_ASSET_DIR=release-assets/kof97
export DINO_PUBLISH_ASSET_DIR=release-assets/dino
export WOFA_PUBLISH_ASSET_DIR=release-assets/wofa
export SITE_BASE=/
pnpm build
pnpm exec playwright test tests/browser/classics.spec.ts tests/browser/acceptance.spec.ts tests/browser/release.spec.ts --workers=3
```

本地类型检查无诊断，17 项单测通过，含 6 项[新增规则测试](../tests/classics.test.ts)。两条路径的[游戏流程](../tests/browser/classics.spec.ts)、首页和发布检查各 40 项通过。扫雷胜负用例控制随机数以便复现最后一格，正常游玩随机布雷。320×568 Chromium 模拟触控检查整机可见、长按、方向键和落子，另在 390×844 检查布局。尚未在手机真机或公网验收。
