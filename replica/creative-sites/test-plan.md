# 创意实验验收计划

## 已自动验收

- `tests/browser/experiments.spec.ts` 覆盖首页三个入口和 Earth 缺席检查。
- Silk 覆盖初始画面、拖动绘制、绘制后控制栏出现、打开 Controls 和 New。
- Song Maker 覆盖旋律 Canvas 点击、Play/Stop 状态和原站工具栏存在。
- F04-H1 与 F04-N1 见[驾驶测试](../../tests/browser/slow-roads.spec.ts)。验证开始页、道路生成、W 加速、P 暂停与恢复，捕获 HTTP 错误与脚本异常。场景切换、音频和设置仍待实测。
- F04-E1 及其他两个页面在 320px 宽度通过外层水平溢出检查。
- `pnpm check`、`pnpm build` 和专门浏览器回归已通过。

## 2026-12-25 Chromium 复测

桌面终端启动独立浏览器后，根路径和子路径各 6 项回归通过。驾驶在 640×400 的独立低画质上下文中实测，详情见[验收记录](../../docs/slow-roads-evaluation.md)。

## 2026-12-24 交接复测

- `pnpm check` 通过，0 errors、0 warnings、0 hints。
- 根路径和 `SITE_BASE=/funny-coll/` 子路径的 `pnpm build` 均通过，均生成 42 页。
- 静态 HTTP 核对通过 `/silk/`、`/song-maker/`、本地副本入口、Silk 脚本、Song Maker bundle、钢琴采样和乐器图标，全部返回 200。核对后 4415 端口已关闭。
- 本次 Playwright 复测未进入页面。内置 Chromium 在启动时 SIGTRAP，系统 Chrome 启动时 SIGABRT，WebKit 启动时 Abort trap 6。三者均发生在页面创建前，属于当前浏览器运行环境故障。

## 待真实设备补验

- iOS Safari 的 Web Audio 自动播放提示和实际音量。
- iOS Safari 与 Android Chrome 的指针、触摸取消和画布连续拖动。
- Song Maker 不同移动浏览器的原始采样加载、延迟和音量。
- Slow Roads 桌面 WebGL 帧率、资源加载、键盘与手柄输入、天气切换和窗口失焦恢复。
- Slow Roads 移动设备的显存占用、设备像素比、触控提示和低端设备降级。
- Silk 图片保存行为在 iOS 浏览器中的表现。

## 已知浏览器提示

- Silk 原页面保留了少量原始无障碍缺口，当前回归记录页面可用性，不篡改原站 DOM 以追求视觉一致。
- Song Maker 会在没有 Web MIDI 权限的浏览器里输出权限提示。它不阻止网格播放和音频采样。
