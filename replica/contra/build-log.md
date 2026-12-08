# 红白机播放器构建记录

2026-12-08，S01–S03 最小可玩版完成；S04 待实现。[架构](architecture.md) · [功能矩阵](features.csv) · [桌面](build-screens/desktop.png) / [竖屏](build-screens/mobile.png) / [横屏](build-screens/landscape.png)。

- 新入口 `/contra/`，合集显示「红白机」。自制 NROM「信号场」为默认内容，可用文件夹按钮载入本机 NTSC `.nes`，或切回内置卡带。页面和构建产物没有原作游戏文件，无账号、API、文件上传或 DNS 变更。
- JSNES 3.1.0 输出 256×240 帧，用原创卡带验证两套输入及 APU 响应。浏览器端验证按键产生像素变化、暂停冻结、重置、静音开关、本机文件装载与无效文件回退、竖屏/横屏布局与 axe 检查。
- `pnpm check` 0 错误；`pnpm test` 8/8；根路径 Chromium 全量 16/16；`/funny-coll/` 前缀 NES 3/3；`http://127.0.0.1:4328/contra/` 实际开发地址通过画面及移动检查。
- 未完成：三槽即时存读档、改键、物理手柄、快进、滤镜、金手指。未用目标游戏验证帧与音频，未做 iOS/Android 真机输入和扬声器验收。下一轮用用户本机同版本文件核对第一关、双人、持续性能和音画。

## 实体按键、三档画面与本机自动加载

- 三档大小和全屏，尺寸记忆，静态按键命中区与独立键帽行程。[桌面](build-screens/desktop.png) · [竖屏](build-screens/mobile.png) · [横屏](build-screens/landscape.png)。
- 按 [README](../../README.md) 配置仓库外已核对的美版卡带，在本机开发地址从合集进入即可自动运行。Chromium 验证 ROM 响应、原版标题、丛林首关开始、输入和非零 PCM；未验整关、双人实玩、长期性能或真机扬声器。
- `pnpm check` 0 错误、单测 8/8、根路径 Chromium 18/18、Pages 前缀 NES 5/5。两种公开构建在设置本机卡带路径的环境下均未包含 ROM、端点标记或本机文件路径。
- [引擎兼容矩阵](engine-matrix.md)已核对美/日/欧三版摘要、Mapper、区域与上游实现。本站继续运行 JSNES；其他内核尚未接入或基准测试。
