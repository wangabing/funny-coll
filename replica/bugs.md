# funny-coll 验收结果

## 结果

- 基线 Chromium：12 个用例，10 通过，2 失败。两处失败已修复并保留回归测试。调整掌机布局时另发现一处短屏布局回归，已修复。
- 最终 Chromium：根路径 12/12，`/funny-coll/` 12/12；包含桌面键盘、触屏模拟、320×480 短屏、合集/游戏的 axe WCAG A/AA 检查。5 项规则单测通过。
- 已复现并修复：S1 1，S2 0，S3 2，S4 1；无已复现的开放问题。BUG-004 在上一轮给出的试玩地址复现，吻合“网页打开但不能玩”；用户所用设备仍未知。

### BUG-004：开发试玩地址返回页面但游戏脚本加载失败

- Severity: S1（开发试玩入口的核心流程完全阻塞）
- Flow / case: F01-H1；Screen: S01
- Build: 上一轮启动的开发服务，Chromium

Steps
1. 在上一轮给出的 `http://127.0.0.1:4327/tetris/` 打开新标签页。
2. 等待初始化并尝试点击「开始」。

Expected: 页面进入待机并可开局。  
Actual: 主文档 200，规则库模块返回 `504 Outdated Optimize Dep`，游戏停在初始状态，开始按钮不可用。只测试构建产物未发现该问题。  
Evidence: 实际开发 URL 的浏览器网络响应 `/node_modules/.vite/deps/tetris-toolkit.js` 返回 504。  
Status: 已修复。开发模式直接使用规则库的 ESM 版本，不经过 Vite 预打包。在 [4328 新地址](http://127.0.0.1:4328/tetris/) 实测，保持服务运行并执行构建后刷新，仍能开局、左移并用空格落块。

### BUG-001：点虚拟方向后空格不再落块

- Severity: S3（仍可点「落下」或移开焦点）
- Flow / case: F01-E1 / F02-E1；Screen: S01
- Build: `5c388a0`；Chromium，桌面键鼠

Steps
1. 打开 `/tetris/`，点击「开始」。
2. 用鼠标点击虚拟「左移」，随后按物理空格。

Expected: 活动块触底锁定，下一块出场，分数更新。  
Actual: 空格激活仍有鼠标焦点的「左移」，分数保持 00000。  
Evidence: [混合输入回归测试](../tests/browser/acceptance.spec.ts)，基线超时且分数为 00000。  
Status: 已修复。指针交互后仍使用空格落块，同时保留 Tab 聚焦按钮的原生键盘激活。

### BUG-002：初始化未运行时继续显示载入中

- Severity: S4
- Flow / case: F01-N1；Screen: S01
- Build: `5c388a0`；Chromium，禁用 JavaScript

Steps
1. 使用禁用 JavaScript 的上下文打开 `/tetris/`。
2. 观察初始状态。

Expected: 未初始化提示与不可用的游戏键，返回链接仍可用。  
Actual: 状态显示「载入中」，没有脚本把它更新成不可用。  
Evidence: [禁用脚本回归测试](../tests/browser/acceptance.spec.ts)与基线可访问性树。  
Status: 已修复。静态状态改为「游戏未载入」，仅初始化成功后进入待机。

### BUG-003：新版圆键在矮屏低于首屏

- Severity: S3
- Flow / case: F01-E2；Screen: S01
- Build: 本轮第一次掌机布局更新；Chromium 320×480 触屏模拟

Steps
1. 以 320×480 打开游戏，不滚动。
2. 检查主键和方向键是否完整可见。

Expected: 棋盘和主要按键完整呈现在首屏。  
Actual: 主键只有约 70% 进入视口。  
Evidence: [短屏回归测试](../tests/browser/acceptance.spec.ts)，首次迭代视口占比约 0.70。  
Status: 已修复。收紧矮屏读数区域，保留 44×44 的核心按键。正式页面见[桌面](clone-screens/S01.png)和[手机](clone-screens/S01-mobile.png)。

## 待检查

- 本机 macOS 14 的 Playwright WebKit 在创建页面前返回 `Page.overrideSetting: Unknown setting: PushAPIEnabled`，该轮中止；没有得到 WebKit 应用结果。
- 仍需实际 iOS Safari / Android Chrome 验证双拇指长按、误滚动、触摸取消、系统音量与辅助技术。axe 通过不代表游戏已经能用读屏完整游玩。
- 本轮将黄壳、浅色 LCD、左主键和右侧圆形方向簇做得更接近参考版，但不声称视觉、掉落时序或连发手感完全一致。部署和 DNS 尚未执行。
