# 《愤怒的小鸟》《植物大战僵尸》资源与网页接入评估

2026-12-13 核查，以初代经典玩法和站内即玩为目标。**《愤怒的小鸟》优先接入官方 Chrome 网页版的留存快照，已实测首关三星。《植物大战僵尸》优先采用 PC GOTY 数据配合 PvZ-Portable，已核实引擎资源，下一步需要用实际 GOTY 数据验证。** 两条首选路线沿用小站的 Astro 静态部署。 [Chrome 网页镜像](https://angrybirdsfan.github.io/AngryBirdsChrome/) · [PvZ-Portable 网页上游](https://wszqkzqk.github.io/PvZ-Portable/pvz-portable.html) · [Astro 配置](../astro.config.mjs)

## 《愤怒的小鸟》

### 发行与资源

- **初代与移动重制。** 初代于 2009 年推出，早期手机发行版在 2019 年下架。Rovio 于 2022 年 3 月 31 日发布 `Rovio Classics: Angry Birds`，用 Unity 重建 2012 年初的章节、彩蛋及额外内容。Apple 商店 API 目前仍列出 Rovio 的 iOS 版 `Red's First Flight`，商品 ID 为 `1596736236`。商店客户端适合做操作与关卡参考，网页发布可另用原有 Chrome 构建。`Angry Birds 2` 是续作，有独立的发行与玩法。 [Rovio 历史回顾](https://www.rovio.com/articles/angry-birds-celebrates-15th-anniversary-with-special-in-game-events-and-more/) · [Rovio 发布公告](https://www.rovio.com/articles/a-classic-returns-rovio-classics-angry-birds-launches-today/) · [Apple 条目 API](https://itunes.apple.com/lookup?id=1596736236&country=US) · [Rovio 续作](https://www.rovio.com/games/angry-birds-2/)
- **Angry Birds Chrome。** 历史发行域名为 `chrome.angrybirds.com`，本次直连未能建立 HTTPS。社区快照的 Pages 实例返回 HTTP 200，固定提交 `750e80d6267e44a89dc93dc6e98ec897e29b633b` 保留页面、GWT 编译加载器 `fowl/fowl.nocache.js`、运行脚本、图像、关卡资源和 MP3 等。资源来自社区留存的官方网页版本，发布前可逐文件与取得的历史快照核对。镜像提交中的 `main.js` 等文件用于 Electron 包装，自托管方案可直接从网页入口及资源目录开始。 [历史发行域名](https://chrome.angrybirds.com/) · [镜像固定提交](https://github.com/AngryBirdsFan/AngryBirdsChrome/tree/750e80d6267e44a89dc93dc6e98ec897e29b633b) · [镜像 Pages](https://angrybirdsfan.github.io/AngryBirdsChrome/)
- **原网页版本的范围。** 选版时以该 Chrome 快照实际能打开的章节为准。弹弓物理、关卡布局、画面和声效可直接复用该历史构建。镜像入口还会引入已退役的 AppCache、旧 Google 支付脚本、社交与统计请求。HTML 中的 Flash 检测用作音频回退，优先走 Web Audio。接入时抽出游戏所需页面和相对路径，逐个核对运行脚本内的旧域名、资源请求与存档写入，再复测清理旧依赖后的完整开局。 [镜像 HTML](https://github.com/AngryBirdsFan/AngryBirdsChrome/blob/750e80d6267e44a89dc93dc6e98ec897e29b633b/index.html) · [GWT 产物目录](https://github.com/AngryBirdsFan/AngryBirdsChrome/tree/750e80d6267e44a89dc93dc6e98ec897e29b633b/fowl) · [Web Audio 自动播放策略](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
- **YIKM 同名条目。** 中文关键词返回 6 个 Java 版。抽查 `fcgame-29658`、`fcgame-28506`、`fcgame-26244` 的 JAR 清单，分别见 `mob.ua`、`Vendor`／`StuntCat`、`Zed`／`novchik`，三个样本均缺少 Rovio 初代发行来源证据。Chrome 快照的原作来源更明确。 [YIKM 目录查询](https://api.fast-cdn.cn/catalog?tab=games&platform=ALL&q=%E6%84%A4%E6%80%92%E7%9A%84%E5%B0%8F%E9%B8%9F&page=0&limit=50)

### 站内路线

优先使用自托管的 Chrome 网页快照，入口标题标明 Chrome 版。保留原画布比例、缩放和拖拽过程。手机上从弹弓开始捕获指针，按画布缩放换算触点，松开即发射，浏览器取消手势时归位。验收先完成第一关和重试，再试至少一种在空中点按触发的能力，检查胜利结算、星级、刷新后解锁状态与音乐、拉弓、碰撞声。分开记录首关必需文件与后续章节文件，统计真实浏览器传输量。 [Chrome 网页镜像](https://angrybirdsfan.github.io/AngryBirdsChrome/) · [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) · [本站首局测量](performance-baseline.md)

若保留原作行为的维护成本较高，第二条路线是在 Phaser 中实现弹弓短关卡。Matter 物理支持刚体、约束和碰撞，可实现抛射及结构倒塌。独立实现需重新调校鸟的质量、牵引长度、接触伤害、破坏阈值和计分，按自制短篇验收。Android APK、Windows EXE 或 Unity 移动发行需要各自的运行层或独立 Web 构建，优先级低于已有的 Chrome 构建。 [Phaser Matter 官方文档](https://docs.phaser.io/phaser/concepts/physics/matter) · [Rovio 重制公告](https://www.rovio.com/articles/a-classic-returns-rovio-classics-angry-birds-launches-today/)

## 《植物大战僵尸》

### 发行与资源

- **PC 原作与 GOTY。** Steam 商品 `3590` 由 PopCap 开发和发行，商店标注初始发行日期为 2009 年 5 月 5 日，列出 50 关冒险及迷你游戏、解谜、生存等模式。PvZ-Portable 优先匹配 PopCap 英文独立版 `1.2.0.1073`，也支持 Steam GOTY `1.2.0.1096` 和官方中文 GOTY 资源 `1.1.0.1056`。其他版个别文本键名有差异，上游提供生成兼容 XML 的脚本。Steam 可作为现有正式数据来源，本轮尚缺实际可导入的 GOTY 数据包。 [Steam 商店详情镜像](https://store.st.dl.eccdnx.com/app/3590/?l=english) · [上游版本兼容说明](https://github.com/wszqkzqk/PvZ-Portable/tree/0.3.2#game-assets--version-compatibility)
- **原作移动版与重制。** EA 仍提供一代的正式移动商店条目。2025 年 10 月 23 日发行的 `Replanted` 增加本地双人及 Cloudy Day、Rest In Peace 等模式，官方页面提供 PC、主机与 Apple Arcade 等商店入口，可用于识别玩家期待的版本和对照画质。 [EA 初代](https://www.ea.com/games/plants-vs-zombies/plants-vs-zombies) · [Apple 初代条目 API](https://itunes.apple.com/lookup?id=893677096&country=US) · [EA Replanted](https://www.ea.com/games/plants-vs-zombies/plants-vs-zombies-replanted)
- **PopCap Flash 网页版。** 4399 的 `18012` 是中文承载页，旧页面嵌入区域为 `540×405`。其 CDN 上的 `pvz_9_15.swf`、`resources.swf`、`data.xml`、`properties/externalStrings.txt` 和 10 个 `music/*.mp3` 均返回 HTTP 200。含音乐的原网页资源约 16 MB。主 SWF 为压缩 Flash 10，内含 Adobe Flex 3、`com.popcap.flash` 和 2009 年 9 月 15 日构建元数据，SHA-256 为 `160385a3297c277b8a2076f9af46474435c9f122050062647a8e7c420dcdf1be`。同源原型直接加载游戏主 SWF。旧 PopCap 网页的 Wayback 记录本次访问超时。 [4399 入口](https://www.4399.com/flash/18012.htm) · [游戏主 SWF](https://s4.4399.com/4399swf/upload_swf/ftp/20090929/1/pvz_9_15.swf) · [资源 SWF](https://s4.4399.com/4399swf/upload_swf/ftp/20090929/1/resources.swf) · [原文件记录](https://github.com/liuzhuoling2011/plants-vs-zombies-flash-remake/blob/main/FINDINGS.md)
- **Nintendo DS 英文版。** YIKM 条目 `fcgame-25779` 的 ZIP 为 25,183,268 字节，SHA-256 `d7572e6f5a75811496d9e1e11e2d111e7945378ff7f1df3f9dd3c6799815ce53` 与目录一致。解包后的 ROM 为 67,108,864 字节，卡带代码 `BWBE`。同一查询也列出 FC、Java 改编。DS 可沿现有 EmulatorJS 走独立的「DS 英文版」入口，接入难点在于双屏布局、触屏坐标及默认鼠标锁定。 [YIKM 目录查询](https://api.fast-cdn.cn/catalog?tab=games&platform=ALL&q=%E6%A4%8D%E7%89%A9%E5%A4%A7%E6%88%98%E5%83%B5%E5%B0%B8&page=0&limit=50) · [EmulatorJS Nintendo DS 文档](https://emulatorjs.org/docs/systems/nintendo-ds/)

### 站内路线

**GOTY 完整版优先用 PvZ-Portable。** 上游以 C++20、SDL3 和 OpenGL ES 2.0 重实现 GOTY 引擎，使用原作美术、字体、音效与 MO3 音乐。版本 `0.3.2` 提供 `2,404,315` 字节的无游戏数据 WebAssembly ZIP，其 SHA-256 为 `fe50ed74415a87dce2dd217e9d31b6f362e97340caeade859877620358f850a8`。当前构建使用单线程、Asyncify、可增长内存和 IndexedDB 文件系统。上游公开示例部署在 GitHub Pages，入口返回 HTTP 200。源代码采用 LGPL-3.0-or-later，发布固定版本时一并提供对应源码与许可。 [上游引擎说明](https://github.com/wszqkzqk/PvZ-Portable/tree/0.3.2) · [0.3.2 发行包](https://github.com/wszqkzqk/PvZ-Portable/releases/tag/0.3.2) · [构建选项](https://github.com/wszqkzqk/PvZ-Portable/blob/0.3.2/CMakeLists.txt) · [上游网页](https://wszqkzqk.github.io/PvZ-Portable/pvz-portable.html)

接入时将 GOTY 的 `main.pak` 与 `properties/` 放入引擎的虚拟文件系统。上游支持导入 ZIP 或文件夹，并把存档写入 IndexedDB，支持 ZIP 导出与导入。小站可沿同一接口加载版本化、同源的资源，从用户点「开始」的手势启动音频，保留读取失败后的重试。上游 shell 从外部 CDN 取 JSZip，站内可改为同源固定依赖或直接加载各个数据文件。ZIP 仅约 2.40 MB 的数字指引擎发行包，首次传输和手机内存还需带 GOTY 数据实测。GOTY 的玩家档案可与原作对照，关卡中途默认采用上游的 `.v4` 存档格式。 [上游播放器源码](https://github.com/wszqkzqk/PvZ-Portable/blob/0.3.2/wasm/shell.html) · [上游存档说明](https://github.com/wszqkzqk/PvZ-Portable/tree/0.3.2#save-data--conversion-tools) · [本站 PC 播放器](../src/components/PcGamePlayer.astro)

**Flash 网页版可用 Ruffle 做短版候选。** Ruffle 有可自托管的 JS/WASM 包，支持 AVM2/ActionScript 3。固定版本已显示 PopCap 标题，首次点击进入关卡仍需排查。若采用此路线，继续核查新游戏、第一关结算、阳光与种植操作、背景乐及下一关，按实际打开的章节和模式标注。 [Ruffle 官方下载与自托管](https://ruffle.rs/downloads) · [Ruffle AVM2 状态](https://ruffle.rs/compatibility/avm2) · [4399 网页版本](https://www.4399.com/flash/18012.htm)

**Flash 的 HTML5 重制与其他重实现。** `liuzhuoling2011/plants-vs-zombies-flash-remake` 的 Pages 实例返回 HTTP 200。作者根据 4399 Flash 逻辑和资源移植为 Canvas，记录了音乐延后、WebP、分层动画、约 10.1 MB 素材和明确的小游戏缺口。用于简短中文网页版本时可对照原 SWF 验证机理。`lvplay2/JSPvZ` 有中英文静态资源和入口，适合观察旧 JavaScript 版本的差异。`Patoke/re-plants-vs-zombies` 是 GOTY 逆向重建路线，可作机制研究参考，本轮选用已有固定 WASM 发行的 PvZ-Portable。 [Flash 重制试玩](https://liuzhuoling2011.github.io/plants-vs-zombies-flash-remake/) · [重制实现记录](https://github.com/liuzhuoling2011/plants-vs-zombies-flash-remake/blob/main/FINDINGS.md) · [重制缺口](https://github.com/liuzhuoling2011/plants-vs-zombies-flash-remake/blob/main/GAPS.md) · [JSPvZ](https://github.com/lvplay2/JSPvZ) · [GOTY 逆向重建项目](https://github.com/Patoke/re-plants-vs-zombies)

## Chromium 实测

桌面 Chromium 视口为 1024×760，从同源 `/sub/` 子路径加载，并阻断第三方请求。页面未启用跨源隔离。表中数据是裸 HTTP 的成功响应体积，按 URL 去重，包含该步骤加载的播放器、引擎和游戏资源。

| 候选 | 已验证 | 待验证 |
| --- | --- | --- |
| 《愤怒的小鸟》Chrome 网页版 | 下载 ZIP 的提交与 `750e80d6267e44a89dc93dc6e98ec897e29b633b` 一致。点击 `PLAY`，进入 `Poached Eggs` 第一关，跳过片头与引导，拖动并释放弹弓，三星结算 32,390 分。游戏显示区 840×480。362 个成功响应合计约 17.8 MB。拦截旧 Google 等请求后出现 `google is not defined`，仍走完首关。 | 清理旧页面后重跑首关。测真机拖拽、画面缩放、音乐与碰撞声、后续章节、刷新保留星级。 |
| 《植物大战僵尸》PC GOTY + PvZ-Portable 0.3.2 | 同源打开资源导入界面。阻断第三方请求时，原页面的 JSZip 外链失败。发行 ZIP 约 2.40 MB，包含引擎。 | 取得该版本实际 `main.pak` 与 `properties/`，改为同源加载，从新档实测种植、收集阳光、声音、过关及刷新读档，再测手机帧率与内存。 |
| 《植物大战僵尸》DS 英文版 + EmulatorJS 4.2.3 | DeSmuME 2015 和 melonDS 的单线程 WASM 均在无外部 BIOS 文件的条件下启动并显示版权画面。DeSmuME 2015 进入 `START ADVENTURE`，到菜单约 27.3 MB，WASM 线性内存增长至 128 MiB。 | 默认鼠标触控映射锁定指针。修正映射后实测下屏种植、双屏画面与手机内存。 |
| 《植物大战僵尸》PopCap Flash + Ruffle 0.8.0 | 资源不足时白屏。补齐文本与音乐请求后，显示原版 `CLICK TO START!` 标题。至此 17 个成功响应约 31.2 MB，其中 WASM 约 14.6 MB。 | 点击测试尚未进入关卡，需继续定位输入或运行时兼容性。 |

## 接入与验收

1. 先接入《愤怒的小鸟》Chrome 快照，固定镜像提交，清理旧网页外围依赖，从站内入口自动加载。同步为 PvZ-Portable 准备 GOTY 数据，优先试 PopCap 英文 `1.2.0.1073` 或 Steam `1.2.0.1096`，若采用官方中文 `1.1.0.1056`，复验文本与字幕。两款都记录入库资源的版本、大小及摘要，沿用小站的进度、重试、音量和全屏操作。根路径和 `/funny-coll/` 子路径都检查脚本、WASM、音频与关卡相对路径。 [站内接入模板](game-integration.md) · [游戏目录](../src/data/games.ts) · [Pages 工作流](../.github/workflows/pages.yml)
2. 站点响应本次为 GitHub Pages 的 HTTP 200，未见 COOP/COEP 头。Chrome 网页版和上述单线程 WASM 可沿现有静态架构。需要 `SharedArrayBuffer` 的多线程构建须部署在能正确设置跨源隔离响应头的环境并重新验收。分开测首屏和首关传输量、首次可操作时间、重访缓存和启动峰值内存。Pages 发布产物上限为 1 GB，月带宽软限制为 100 GB。 [Emscripten 线程说明](https://emscripten.org/docs/porting/pthreads.html) · [GitHub Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [本站性能测量](performance-baseline.md)
3. 分别用桌面 Chromium、iPhone Safari 和 Android Chrome 做开局验收。对小鸟检查完整的拖动、释放、能力点按、星级和解锁。对 PvZ 检查选择种子、种植、收集阳光、铲除、结算到下一关以及刷新续玩。两款同时记录横竖屏缩放、帧间隔、首个声效、静音恢复和切后台再打开。PvZ 可逐帧对照同版本 PC 原作开局，核对草坪布局、植物动画、僵尸节奏、音乐和一局存档恢复。借助站内模板记录加载与开局事件，来源链接留在仓库文档。 [真机验收](mobile-playtest.md) · [统计口径](analytics.md) · [游戏体验技能](../.codex/skills/funny-coll-game-ux/SKILL.md) · [仓库约定](../AGENTS.md)

## 站内实现

- 《愤怒的小鸟》沿用固定提交 `750e80d6267e44a89dc93dc6e98ec897e29b633b` 的 840×480 HD 画面和原关卡。GWT 产物的局部修改移除旧统计、远程日志、登录查询、联网检查和 YouTube 脚本入口，并接入本站的 Web Audio 音量。用本机存储保留关卡进度。 [游戏入口](../src/pages/angry-birds/index.astro) · [网页版文件](../public/games/angry-birds/chrome/)
- 《植物大战僵尸》采用 PvZ-Portable `0.3.2` 和英文 GOTY `1.2.0.1073`。原程序版本元数据可核对该版本号，入库为 `main.pak` 与 `properties/` 数据。原包 SHA-256 为 `52f80af98dea660e5d28b63596272c8c378f89aabfc93b9d7d3eb2c2ef422b87`，`main.pak` 为 `0cbdba7ecd6106cca3190976061922ef61011c1896205b10cbc204aaa9d88cba`。播放器并行读取引擎与游戏数据，以原生 800×600 渲染，用 IndexedDB 保存玩家档案及引擎写入的进度。对应源码和许可随播放器提供。 [年度版存档来源](https://github.com/popcap-games/PvZ/tree/8a56d5a71cf82ece6266d763facbfcfd1c3bf22d/game) · [游戏入口](../src/pages/pvz/index.astro) · [播放器源码](../public/games/pvz/portable/browser.js)
- 两款共用自适应外框，静音在左，全屏在右，展开「开局提示」可查初次操作。从合集进入时先显示原作封面，点击「开始游戏」再下载引擎与数据。根路径 Chromium 回归 50 项通过，25 项按环境跳过，Pages 子路径新增 3 项通过。桌面 Chromium 和 390×844 Chromium 触屏均已启动。触屏实测小鸟首关 29,710 分结算，刷新后保留星级并解锁第 2 关。PvZ 实测创建档案、在 1-1 种下豌豆射手，刷新后读回玩家档案。两者均采到非零游戏音频，PvZ 验证静音时音频峰值为零，恢复后重新有输出。首局成功响应体积约 18 MB 与 53 MB。存档恢复范围、后续章节、移动真机和实际扬声器听感待补验。 [共用播放器](../src/components/FrameGamePlayer.astro) · [浏览器回归](../tests/browser/frame-games.spec.ts)
- `9b5816d` 补验了脚本延迟、44 px 返回箭头与正式站启动。PvZ 从游戏内「Menu → Main Menu → Leave」退出草坪后，IndexedDB 实测保存原作 `.v4` 局内存档，刷新后读回 1-1 并显示「Continue Game?」。WebKit 测试环境在创建页面时因协议设置不匹配退出，Safari 真机待验。 [部署与复测](../replica/deploy.md#2026-12-13-愤怒的小鸟与植物大战僵尸上线)
