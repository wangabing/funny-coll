# 魂斗罗与超级马里奥

合集里的两款游戏打开后自动读取同源原版卡带。等标题出现，按 START 开局。电脑可用方向键、Z（A）、X（B）、Enter（START）和 Shift（SELECT）。手机用八向十字键，支持另一只手同时按住 A、B。打开「按键设置」可分别改一号、二号手柄的键位。已占用的键会交换，浏览器记住改键，两款游戏共用。设置期间暂停，关闭后恢复打开设置前的运行状态。

工具栏左侧是选卡、暂停、重置、声音和按键设置，右侧是小、中、大和全屏。空间充足时两组同行，窄屏时保留左右对齐并分行。按钮点击区为 44×44 px。自动读取失败可重试或换本机卡带，首屏和恢复流程均使用原版游戏名称。开局提示在手柄下方展开。

## 版本与实现

- 《超级马里奥》采用 YIKM FC 目录的初代 Super Mario Bros.，条目 `fcgame-3501`。原始 iNES 文件为 40,976 字节，Mapper 0、NTSC、32 KiB PRG、8 KiB CHR，SHA-256 为 `f61548fdf1670cffefcc4f0b7bdcdd9eaba0c226e3b74f8666071496988248de`，与参考目录一致。首页封面取自该卡带标题画面，以最近邻缩放。[参考站](https://yikm.cc/) · [目录查询](https://api.fast-cdn.cn/catalog?tab=games&platform=FC&q=%E9%A9%AC%E9%87%8C%E5%A5%A5&page=0&limit=24) · [入库卡带](../public/games/mario/super-mario-bros.nes)
- 《魂斗罗》沿用美版卡带。外壳参考北美 NES 的灰白塑料面板、黑色控制面板和暗红动作键。两款游戏均由 JSNES 3.1.0 执行原始卡带指令和 APU 音源，保留 256×240 原始像素，按约 60.10 Hz 推进。浏览器绘制时复用帧缓冲，音频输出使用 48 kHz PCM，由 Web Audio 重采样到输出设备。[共用界面](../src/components/NesConsole.astro) · [模拟器驱动](../src/nes/player.ts) · [音频](../src/nes/audio.ts)
- 开发和正式部署使用同一份卡带和封面。自动装载不依赖参考站或外站请求。[仓库指引](../AGENTS.md#站内页面)

## 复测

安装依赖后运行 `pnpm check`、`pnpm test`。对 `SITE_BASE=/` 和 `SITE_BASE=/funny-coll` 分别运行 `pnpm build`，再使用相同的 `SITE_BASE` 运行 `pnpm test:browser tests/browser/nes.spec.ts`。用例覆盖标题到首关、马里奥加速移动和跳跃、魂斗罗重试、改键持久化、多指方向键以及最窄手机视口。[浏览器回归](../tests/browser/nes.spec.ts)

运行 `node scripts/measure-nes.mjs https://fun.xiaozhan.info/`，在 390×844 Chromium 触屏模拟中打开声音并从标题进入马里奥 1-1，采集 8 秒的实际帧提交间隔和 Web Audio 数据。音频探针记录浏览器排程的 PCM 和空隙，扬声器听感需要真机确认。[复测脚本](../scripts/measure-nes.mjs)

2026-12-13 预检使用 Chromium 151，采样获得 481 帧、60.11 帧/秒、P95 帧间隔 17.6 毫秒。374 段音频的绝对峰值为 0.2713，采样内没有大于 2 毫秒的排程间隙。浏览器回归从标题进入 1-1 后按画布像素跟踪马里奥跑跳。其余关卡与手机扬声器听感待测。

## 双截龙2

使用 YIKM 的 `fcgame-3202` FC 日版《双截龙2：复仇》。原卡为 262,160 字节的 iNES 文件，NTSC、Mapper 4（MMC3），128 KiB PRG 和 128 KiB CHR。SHA-256 为 `f44a1e2294c27f13fccdac6fd9b90efbeb5d863c15188de4d7937b61941cd6f4`，与参考目录一致。封面截取自原卡标题画面。播放器沿用 JSNES 3.1.0、256×240 原生像素和 APU 音频。[参考目录](https://api.fast-cdn.cn/catalog?tab=games&platform=FC&q=%E5%8F%8C%E6%88%AA%E9%BE%99&page=0&limit=60) · [入库卡带](../public/games/dd2/double-dragon-ii.nes)

标题页按 START 后选 1P PLAY，再按 START 确认，日文剧情也可按 START 跳过。在第一关蓝色卷帘门前向黄色货箱移动，A 向右、B 向左出招，同时按 A+B 跳跃。浏览器验收通过原作标题、单人开局、首关移动和组合跳跃。[游戏入口与提示](../src/pages/dd2/index.astro) · [浏览器回归](../tests/browser/nes.spec.ts)

运行 `node scripts/measure-classics.mjs https://fun.xiaozhan.info/ dd2` 可复测首关附近帧率和音频。390×844 Chromium 在本地 8.2 秒采样中测得 60.03 帧/秒和 0.310 的 Web Audio 波形峰值。完整关卡、双人通关和手机真机扬声器待验。[采样脚本](../scripts/measure-classics.mjs)
