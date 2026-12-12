# 拳皇97 · 街机接入记录

- 参考 [YIKM.CC](https://yikm.cc/) 的街机分类入口；本站使用自己的合集卡片和独立 `/kof97/` 页面，不依赖参考站资源。首页及加载画面可使用 [SNK 官方街机发行页](https://www.snk-corp.co.jp/us/games/acaneogeo/kof97/)的[经典标题图](https://www.snk-corp.co.jp/us/games/acaneogeo/kof97/img/ss1.png)，保留原版标志和署名。
- 支持 FBNeo 的 Neo Geo MVS 原版 `kof97`（NGM-2320），规格及商店版本见[来源核查](kof97-sources.md)。另需包含 `sp-s3.sp1`、`sm1.sm1`、`sfix.sfix` 和 `000-lo.lo` 的 `neogeo.zip`，对应本版内核的默认 MVS BIOS。AES、改版和合并包未列入本次支持范围。
- 页面在配置两份 ZIP 时从本站自动加载；未配置或失败时提供手动选择，手动选择的文件不上传。文件名和 ZIP 条目大小用于排除空包、错版和缺件；这不是内容校验或可玩保证。播放器检查内核的加载失败信号，并等待帧计数推进后才报启动成功。
- [EmulatorJS 4.2.3](https://www.npmjs.com/package/@emulatorjs/emulatorjs/v/4.2.3) 和 [FBNeo 4.2.3](https://www.npmjs.com/package/@emulatorjs/core-fbneo/v/4.2.3) 由同源静态目录按需加载。单线程 legacy WASM 不要求 GitHub Pages 提供跨源隔离头，已有的 JSNES 和方块引擎不变。
- EmulatorJS 的可读发行脚本、对应 [源码](https://github.com/EmulatorJS/EmulatorJS/tree/4.2.3)、[FBNeo 源码](https://github.com/EmulatorJS/FBNeo)与[打包工具](https://github.com/EmulatorJS/build)供复现。站点停止启动时的版本检查和核心 CDN 回退，并将 WASM 日志转给播放器以检测游戏加载错误。上游许可原文随文件及构建产物中的 `third-party-notices.txt` 一同提供，FBNeo 许可包含非商用等限制。
- 自动加载时，播放器拿到已校验的内核即可初始化 WASM，由 EmulatorJS 的 `EJS_prepareGameFiles` 回调等待网页交付校验后的 ROM 和 BIOS。更新 EmulatorJS 时检查这个回调并更新脚本 URL 的版本参数。[播放器](../src/arcade/player.ts) · [EmulatorJS 脚本](../public/arcade/4.2.3/src/emulator.js)

## 自动加载

本机执行 `pnpm dev --host 127.0.0.1`，默认使用 `.local-assets/kof97/` 或仓库中已确认可分发的 `release-assets/kof97/`。指定其他版本时，将保留原名的两份 ZIP 放进同一目录，用环境变量指定路径。

```sh
KOF97_LOCAL_ASSET_DIR=/absolute/path/to/arcade pnpm dev --host 127.0.0.1
```

`KOF97_LOCAL_ASSET_DIR` 不影响 `pnpm build`。GitHub Pages 工作流的正式构建使用 `KOF97_PUBLISH_ASSET_DIR=release-assets/kof97`，将已确认可分发的游戏 ZIP、BIOS ZIP 及 `classic-cover.jpg` 打包到 `dist/games/kof97/`。这些资源不适用项目代码的 MIT 许可。

开发和发布资源目录中的 `classic-cover.jpg` 均可用于首页卡片与加载画面。未配置资源目录的构建使用内置备用封面并保留手动文件选择。

## 实机验收

浏览器回归覆盖 320 px 手机入口、同源自动加载、下载失败后的手动回退，以及真实 FBNeo WASM 对无效内容的拒绝。合成 ZIP 只验证接线和打包。拿到两份真实资源后，从首页进入并确认标题、投币、选人和完成一局，再检查声音、全屏及手机触控。

## 街机操作

- 默认键盘：方向键移动，`X` / `Z` / `S` / `A` 对应 A / B / C / D，`V` 投币，`Enter` 开始。在「控制与画面」中可改键、恢复键位默认、交换触屏摇杆位置和调音量。键位及显示偏好保存在当前浏览器。
- 手机在画面外使用八向摇杆与 A/B/C/D，支持斜向与攻击同时操作。进入设置会暂停；关闭时会恢复打开之前的暂停状态。初次默认静音，可用工具栏开启声音。全屏保留控制台，浏览器不支持原生全屏时采用页面内扩展。
- 默认原始像素保留 FBNeo 的 304×224 原始画面；平滑和 CRT 采用 EmulatorJS 的上游着色器，不改动游戏时序。设备性能不足时可切回原始像素。
- 本机真实 ROM 在桌面与手机模拟验证了自动加载、投币、暂停画面静止、恢复、音频上下文启动、切换平滑和 CRT。两套路径的 Chromium 回归各 29/29，其中包含改键持久化、全屏和 320 px 双指操作。手机真机触感、扬声器与持续帧率未验证。
