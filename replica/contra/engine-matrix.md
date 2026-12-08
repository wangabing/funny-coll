# NES 网页内核选型

核查日期：2026-12-08。当前保留 **JSNES 3.1.0** 作为原创测试卡带和美版《魂斗罗》的网页内核；日版和欧版优先试 **Nestopia UE（libretro/WASM）**，以 **Mesen CE 2.2.1** 做桌面对照。下表是按卡带选型，不是速度排名。新增候选均只做了上游源码和数据库核查，未在本站跑 WASM 或基准测试。

## 按卡带选内核

| 卡带 | 已核对的板型与时序 | 网页首选 | 网页备选与限制 |
| --- | --- | --- | --- |
| `Contra (USA)` | Mapper 2 / UNROM，NES NTSC（约 60.10 Hz）。[数据库记录][usa] | **JSNES 3.1.0**。本站浏览器已验证标题、首关开场和非零 PCM；整关、音画对照和真机仍待验。[构建记录](build-log.md) | **FCEUmm WASM**，按 NTSC 运行；若已有 Nestopia WASM，也可复用。仅为美版换默认内核前先证明有收益。 |
| `Contra (Japan)` | Mapper 23 / Konami VRC2b，Famicom NTSC。本地为旧 iNES，无子编号；数据库按内容识别 VRC2。[数据库记录][japan] | **Nestopia UE WASM**，先固定产物确认带库或 128 KiB CHR 的 VRC2b 分支，再验开场、可玩的第一关和后续场景。 | **FCEUmm WASM**，仅作待验候选。其 Mapper 23 的子编号 3 走 VRC2，旧 iNES 无子编号会走通用 VRC4，所查的 [CRC 修正表][fceumm-db] 也无该样本的条目。可以用保留原始数据、板型已知的标准 NES 2.0 头（23/3）另做本地测试；不能对所有 Mapper 23 强行套用。JSNES 未实现 Mapper 23。 |
| `Probotector (Europe)` | Mapper 2 / UNROM，NES PAL（约 50.01 Hz）。本地旧 iNES 头与美版逐字节相同，区域必须用卡带内容或显式设置确认。[数据库记录][europe] | **Nestopia UE WASM**。核实具体产物能按内容识别 PAL；必要时为已知欧版设置 `nestopia_force_system=pal`。 | **FCEUmm WASM**，为该版本显式设置 `fceumm_region=PAL`；不能依赖文件选择后仍保留 `(Europe)` 文件名。JSNES 冒烟能出图，不代表 PAL 时序正确，不能用改播放帧率充当 PAL。 |

验证方式：只读检查三个既有本地样本的 16 字节 iNES 头，并复算无头数据的 SHA-1 和 CRC32，未新增下载。SHA-1 与 [样本记录](rom-source.md)、Nestopia 源码的 XML 和实际编入 libretro 的 [内嵌数据库][nst-embedded] 均匹配。CRC32 与 Mesen CE [数据库][mesen-db] 匹配：美版 `F6035030`、日版 `B27B8CF4`、欧版 `B13F00D4`，区域分别为 `NesNtsc`、`Famicom`、`NesPal`。**数据库匹配是选型依据，不代表本站已运行或兼容性已验收。** 其他卡带优先按 NES 2.0 Mapper/子编号及可信数据库选型；旧 iNES 无可靠时序且查不到时，不把猜测当已确认的区域。

## 通用网页候选

| 方案 | 上游证据与许可 | 接入取舍 |
| --- | --- | --- |
| **JSNES 3.1.0**（原生 JS） | [Apache-2.0][jsnes-license]。[Mapper 列表][jsnes-mappers]含 2、不含 23；[ROM 解析][jsnes-rom]能读取 NES 2.0 时序字段，但 [APU][jsnes-apu] 使用 NTSC 时钟；[`setFramerate`][jsnes-rate]只调整音频采样节奏。 | 当前 [播放器](../../src/nes/player.ts) 的 Canvas、PCM 和输入已经接通，NTSC 常见板卡继续走此路径。不能把画面成功或解析成功当成任意版兼容。 |
| **libretro FCEUmm**（C，候选 WASM） | [GNU GPL v2 许可正文][fceumm-license]；[内核源码声明][fceumm-mappers]为 v2 或更新版本（GPL-2.0-or-later）。表中注册 2/23，[Mapper 23 实现][fceumm-vrc]区分 VRC2/VRC4；[区域选项][fceumm-region]支持强制 NTSC/PAL/Dendy，[libretro 文档][fceumm-docs]标称 NTSC 60.10、PAL/Dendy 50.0 Hz。 | 先验证已知板型和弱机实时稳定性，Mapper 编号匹配不是同一硬件变种的保证。[旧头区域逻辑][fceumm-name]可按文件名识别欧版，网页装载不应依赖它。 |
| **libretro Nestopia UE**（C++，候选 WASM） | [GNU GPL v2 许可正文][nst-license]；[内核源码声明][nst-header]为 v2 或更新版本（GPL-2.0-or-later）。[板型实现][nst-mappers]注册 UNROM 和 Mapper 23；[libretro 适配器][nst-runtime]启用外部或内嵌 ROM 数据库，可强制区域。 | 首测本地两种特殊版本。对固定 WASM 构建逐一核实其内核来源、数据库和可用区域选项，不能用当前上游源码替代旧产物的兼容性证据。 |
| **EmulatorJS v4.2.3**（网页外壳，非独立 NES 内核） | [软件包声明][ejs-package]为 GPL-3.0，附 [GPL v3 许可正文][ejs-license]；[版本源码][ejs-cores]列出 NES 的 `fceumm` 和 `nestopia`，这两者不要求线程；[构建仓库][ejs-build]和[发布说明][ejs-release]记录外壳和内核来源。 | 适合快速实测两个 WASM 内核。明确设 `EJS_core` 与区域选项并验证实际生效；不要让通用 `nes`、历史设置或浮动 CDN 版本决定内核。引入完整外壳时还要比较包体、输入焦点、音频解锁与 UI 控制成本。 |
| **Mesen CE 2.2.1**（桌面基准） | [正式仓库与 README][mesen-release]声明 GPL-3.0-or-later；其 [Mapper 工厂][mesen-mappers]对应 2/23，[NES 时序实现][mesen-timing]报告 NTSC 60.0988、PAL 50.0070 Hz。 | 以关闭超频、滤镜、重绕等额外功能的桌面运行做节奏、显示和内容对照，不是网页候选。可用时以实机为最终硬件验证。 |

两条 WASM 路线：先用固定产物的 EmulatorJS 快速比对；若完整外壳尺寸或输入整合不合格，再试单内核裁剪版，保留本站外壳，通过 [libretro 接口][libretro-api]对接装载、重置、步进帧、视频、PCM 与手柄。先试单线程并按需加载；Emscripten 多线程需要 `SharedArrayBuffer` 和 [COOP/COEP][wasm-threads]，须在实际静态部署域名验证响应头与第三方资源兼容性，不能以本地服务替代。公开发 JS/WASM 前固定内核、前端及构建链版本和产物摘要，按所选版本审查各依赖许可证、声明和对应源码提供方式；内核开源许可不授予游戏 ROM 再分发权。商业样本只用本地合法取得的文件测试，不进入站点、CI 共享工件或任何上传接口。

## 切换前的门槛

1. **先测正确性。** 用同一份已知摘要的卡带、确定内核区域和固定逐帧输入；核对标题、进入首关、首关推进、双人、长按/释放、暂停恢复和重置。日版要验证场景切换和图块、欧版要记录实际模拟帧率和音频速度，而非数显示器刷新。按引擎、版本和卡带隔离状态；不假定存档跨内核兼容。
2. **再测整条浏览器路径。** 同画布尺寸、相同音频输出设置，关闭滤镜、快进与重绕。在桌面 Chromium、iPhone Safari 和一台低端 Android Chrome，各跑同输入至少 3 次 × 60 秒；分别记录冷启动下载字节和首个可玩画面、热启动、前台有效模拟帧率、帧时间 P50/P95/P99、重复或跳过的渲染帧、音频欠载、输入到可见响应和峰值内存。NTSC 约 16.64 ms/模拟帧，PAL 约 20.00 ms；仅统计到 60 次 `requestAnimationFrame` 不算模拟达标。
3. **建议准入值，非实测值。** 不降速且按目标区域运行（60 秒内有效模拟帧数与标称值偏差 ≤ 1%），启动后无音频欠载，P95 单帧模拟和绘制开销 ≤ 对应帧预算的 75%。同一设备同一区域的美版不能比 JSNES 明显增加输入延迟；用 P95 输入到像素延迟不增加一帧作为否决线。满足正确性、性能及发布许可后再决定是否按卡带惰性启用候选。不因 WASM 名称、项目规模或代码语言推断更快。

[usa]: https://github.com/libretro/nestopia/blob/d613c2c38f6d30aea69394f62d26a45a8a0932dc/NstDatabase.xml#L26164
[japan]: https://github.com/libretro/nestopia/blob/d613c2c38f6d30aea69394f62d26a45a8a0932dc/NstDatabase.xml#L19029
[europe]: https://github.com/libretro/nestopia/blob/d613c2c38f6d30aea69394f62d26a45a8a0932dc/NstDatabase.xml#L18825
[jsnes-license]: https://github.com/bfirsh/jsnes/blob/v3.1.0/LICENSE
[jsnes-mappers]: https://github.com/bfirsh/jsnes/blob/v3.1.0/src/mappers/index.js#L23
[jsnes-rom]: https://github.com/bfirsh/jsnes/blob/v3.1.0/src/rom.js#L222
[jsnes-apu]: https://github.com/bfirsh/jsnes/blob/v3.1.0/src/papu/index.js#L8
[jsnes-rate]: https://github.com/bfirsh/jsnes/blob/v3.1.0/src/nes.js#L170
[fceumm-license]: https://github.com/libretro/libretro-fceumm/blob/fb919fb6fa881aaa6279b765d480220579e5c606/Copying
[fceumm-mappers]: https://github.com/libretro/libretro-fceumm/blob/fb919fb6fa881aaa6279b765d480220579e5c606/src/ines.c
[fceumm-vrc]: https://github.com/libretro/libretro-fceumm/blob/fb919fb6fa881aaa6279b765d480220579e5c606/src/boards/21_22_23_25.c#L51
[fceumm-db]: https://github.com/libretro/libretro-fceumm/blob/fb919fb6fa881aaa6279b765d480220579e5c606/src/ines-correct.h
[fceumm-name]: https://github.com/libretro/libretro-fceumm/blob/fb919fb6fa881aaa6279b765d480220579e5c606/src/ines.c#L1333
[fceumm-region]: https://github.com/libretro/libretro-fceumm/blob/fb919fb6fa881aaa6279b765d480220579e5c606/src/drivers/libretro/libretro_core_options.h#L76
[fceumm-docs]: https://docs.libretro.com/library/fceumm/
[nst-license]: https://github.com/libretro/nestopia/blob/d613c2c38f6d30aea69394f62d26a45a8a0932dc/COPYING
[nst-header]: https://github.com/libretro/nestopia/blob/d613c2c38f6d30aea69394f62d26a45a8a0932dc/source/core/NstCartridgeInes.cpp#L9
[nst-mappers]: https://github.com/libretro/nestopia/blob/d613c2c38f6d30aea69394f62d26a45a8a0932dc/source/core/board/NstBoard.cpp
[nst-embedded]: https://github.com/libretro/nestopia/blob/d613c2c38f6d30aea69394f62d26a45a8a0932dc/libretro/nstdatabase.hpp
[nst-runtime]: https://github.com/libretro/nestopia/blob/d613c2c38f6d30aea69394f62d26a45a8a0932dc/libretro/libretro.cpp
[ejs-package]: https://github.com/EmulatorJS/EmulatorJS/blob/v4.2.3/package.json
[ejs-license]: https://github.com/EmulatorJS/EmulatorJS/blob/v4.2.3/LICENSE
[ejs-cores]: https://github.com/EmulatorJS/EmulatorJS/blob/v4.2.3/data/src/emulator.js#L2
[ejs-build]: https://github.com/EmulatorJS/build
[ejs-release]: https://github.com/EmulatorJS/EmulatorJS/blob/v4.2.3/README.md#versioning
[mesen-release]: https://github.com/nesdev-org/MesenCE/blob/2.2.1/README.md
[mesen-db]: https://github.com/nesdev-org/MesenCE/blob/2.2.1/UI/Dependencies/MesenNesDB.txt
[mesen-mappers]: https://github.com/nesdev-org/MesenCE/blob/2.2.1/Core/NES/MapperFactory.cpp#L280
[mesen-timing]: https://github.com/nesdev-org/MesenCE/blob/2.2.1/Core/NES/NesConsole.cpp#L352
[libretro-api]: https://github.com/libretro/RetroArch/blob/master/libretro-common/include/libretro.h
[wasm-threads]: https://emscripten.org/docs/porting/pthreads.html
