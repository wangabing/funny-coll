# 四款原作与模拟器操作区

魂斗罗、超级马里奥、坦克大战和冒险岛共用 NES 界面。「画面 小／中／大」和全屏在屏幕下沿，「按键设置」在手柄上沿，与换卡、暂停、重置、声音同一排。手机横屏时，这两排位于屏幕右侧、手柄上方。沿用原来的大小和键位偏好。

## 版本与内核

| 游戏 | YIKM 条目和原作 | 内核 | 实走路线 |
| --- | --- | --- | --- |
| [坦克大战](../src/pages/tank/index.astro) | `fcgame-4275`，Battle City 日版 | JSNES 3.1.0，256×240 | 标题页按 START，看到 STAGE 1 后再确认。下方出发，移动和开炮。 |
| [冒险岛](../src/pages/island/index.astro) | `fcgame-3175`，高桥名人的冒险岛初代日版 | JSNES 3.1.0，256×240 | 进入初关，向右和跳跃。 |
| [超级大金刚](../src/pages/dkc/index.astro) | `fcgame-24863`，Super Donkey Kong 初代日版 | Snes9x，EmulatorJS 4.2.3 同版 WASM | 片头结束后选档、选单人，经刚果丛林进入香蕉丛林并跑跳。 |
| [合金弹头](../src/pages/mslug/index.astro) | `fcgame-5319`，Metal Slug 初代 Neo Geo MVS NGM-2010 | FBNeo，EmulatorJS 4.2.3 同版 WASM | 投币、开始，按射击跳过教学，在第一任务树根下落地。 |

四份下载件的 SHA-256 与 [YIKM 公共目录](https://yikm.cc/)一致。坦克大战与冒险岛的 NES 文件直接入库，超级大金刚从 7z 中提取原样 4 MiB SFC 并装入 ZIP，合金弹头沿用既有 Neo Geo BIOS。两款 FC 的封面从卡带标题截取，另外两款使用参考站对应条目的封面。游戏、封面和内核均从站内加载。Snes9x 跟随原包附带许可证，站点按其非商业许可使用该内核。[上游构建及源码](https://github.com/EmulatorJS/snes9x) · [许可证](../public/arcade/4.2.3/cores/LICENSE-Snes9x.txt)

| 校验对象 | SHA-256 |
| --- | --- |
| 坦克大战 NES | `a869aead5b6957fc62002ff9636e048cc34baf0100d629b07dc51aa18f220c0c` |
| 冒险岛 NES | `b158e76c62ce72cbb082eac629eff09661dbf94e932b2bfd9b7853a2c7fbd85c` |
| 超级大金刚来源 7z | `5591e5673ffb1069c0b705d9d5302fd730338cdc48c2f56f0dd37ab1ac229ce6` |
| 超级大金刚解包 SFC | `98659f0f08f0888d35e0b3ba388a7fffbe2abb67c7016d50c06f4257c2a6867e` |
| 合金弹头 ZIP | `3ebe7ca4166f956a65ae98d86f9172f8b5d4462efa13723a5ea72fcf59adcbf8` |

## 回归与采样

对 `SITE_BASE=/` 与 `SITE_BASE=/funny-coll` 分别构建并运行浏览器测试，检查画面工具与改键入口的位置、320 px 可操作性、真实 FC 首关和真实 SFC／Neo Geo 启动。运行 `node scripts/measure-classics.mjs https://fun.xiaozhan.info/` 可在 390×844 Chromium 触屏模拟中测量四款原作开局附近的实际帧率和 Web Audio 波形峰值。该采样覆盖浏览器输出信号，扬声器听感有待真机验证。[NES 回归](../tests/browser/nes.spec.ts) · [WASM 回归](../tests/browser/arcade.spec.ts) · [采样脚本](../scripts/measure-classics.mjs)

本机使用 Chromium 151 以 390×844 触屏视口验收，每作在开局采集约 8–9 秒。坦克大战、冒险岛、超级大金刚、合金弹头分别测得 60.05、60.00、59.95、60.03 帧/秒，波形峰值分别为 0.260、0.395、0.200、0.387。逐关和真机验收待补。
