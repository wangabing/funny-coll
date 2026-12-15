# 类似《仙剑奇侠传》的经典 RPG 与浏览器移植方案

核查日期为 2026-12-13。以初代《仙剑》的中文剧情、队伍冒险和指令战斗为参照，选了五款中文经典 RPG、两款像素日式 RPG，以及侧重即时战斗的《秦殇》。推荐先做 **《轩辕剑外传：枫之舞》DOS 版**，用同一个网页 DOS 播放器验证《轩辕剑贰》和《金庸群侠传》。《天之痕》的水墨画、中文剧情和人物关系最接近《仙剑》，适合单独做 Windows 网页验证。想先复用本站现成内核，可以从《时空之轮》开始。

## 作品与资源

| 优先级 | 作品与相似处 | 建议锁定的资源与可用性 | 浏览器方案与首轮验收 |
| --- | --- | --- | --- |
| 1 | **《轩辕剑外传：枫之舞》**。战国历史、墨家机关术和队伍冒险，故事可独立游玩。 | **1995 年中文 DOS**。DOS.LOL 保存包 16,911,271 字节，完整下载并通过 ZIP 校验，自动执行 `SWDA.EXE`。同期光盘编目为 `cdg-1883`。Steam App `1508750` 另有正式 PC 商品，已见购买入口，安装件待提取比对。[发行商商品](https://store.st.dl.eccdnx.com/app/1508750/?l=schinese) · [DOS 保存页](https://dos.lol/games/%E8%BD%A9%E8%BE%95%E5%89%91%E5%A4%96%E4%BC%A0%EF%BC%9A%E6%9E%AB%E4%B9%8B%E8%88%9E/) · [光盘编目](https://github.com/tzengyuxio/cdosgame/blob/main/content/games/cdg-1883.md) | **低至中**。js-dos + DOSBox，沿用原程序。验证片头、操作辅子彻、触屏对话、首战、原作存档刷新读回。 |
| 2 | **《轩辕剑贰》**。水墨场景、何然一行、人妖神话和炼妖壶，适合喜欢《仙剑》早期画风的玩家。 | **1994 年中文 DOS**。DOS.LOL 保存包 11,851,597 字节，完整下载并通过 ZIP 校验，自动运行 `swd2/GAME.BAT`，最终调用 `SWD2.EXE`。Steam App `1508740` 有购买入口并附赠繁中初代，安装件待提取比对。[发行商商品](https://store.st.dl.eccdnx.com/app/1508740/?l=schinese) · [DOS 保存页](https://dos.lol/games/%E8%BD%A9%E8%BE%95%E5%89%912/) · [光盘编目](https://github.com/tzengyuxio/cdosgame/blob/main/content/games/cdg-1882.md) | **低至中**。复用《枫之舞》的播放器。优先检查启动批处理、原作菜单键、首战与存档。 |
| 3 | **《金庸群侠传》**。武侠角色、队伍招募、回合制战斗，可自由探索并推进不同支线。 | **1996 年河洛／智冠中文 DOS**。DOS.LOL 保存包 26,133,242 字节，完整下载并通过 ZIP 校验，启动 `PLAY.BAT`。台湾 CD 编目 `cdg-2865`，出版编号「軟體世界 CD版052」。本轮未查得原作的现售 Steam 商品。[DOS 保存页](https://dos.lol/games/%E9%87%91%E5%BA%B8%E7%BE%A4%E4%BE%A0%E4%BC%A0/) · [原版编目与发行广告](https://github.com/tzengyuxio/cdosgame/blob/main/content/games/cdg-2865.md) | **中**。先跑 DOS 原程序。测解压峰值、屋内探索、出门、首场战棋和存档。若需按场景加载，可验证 kys-cpp 的明确数据组合及经典回合制模式。[kys-cpp](https://github.com/scarsty/kys-cpp/blob/dac70cba722f06ec07d1248196727006878df94d/readme.md#webassembly) |
| 4 | **《时空之轮》**（Chrono Trigger）。像素队伍冒险、剧情推动和指令战斗，节奏与《仙剑》相近。 | **1995 年北美 SNES 英文卡带** `Chrono Trigger (USA)`，4 MiB。也可选日文 SFC 卡带。以 No-Intro 摘要核验项目取得的卡带数据。Steam App `613830` 有购买入口，包含更新音画和额外地城，供现代版对照。[卡带校验库](https://github.com/libretro/libretro-database/blob/master/metadat/no-intro/Nintendo%20-%20Super%20Nintendo%20Entertainment%20System.dat) · [Square Enix 商品](https://store.st.dl.eccdnx.com/app/613830/?l=english) | **低**。复用 EmulatorJS 4.2.3 / Snes9x。实走起床、千年祭、首次战斗、存档读回。档案采用原版语言，若另做中文可按补丁、底包和产物摘要标注版本。 |
| 5 | **《最终幻想 VI》**。像素画、队伍群像、随剧情展开的地图与指令式战斗。 | **1994 年北美 SNES 英文修订版** `Final Fantasy III (USA) (Rev 1)`，3 MiB。原名 `Final Fantasy VI` 见日文 SFC 版。日本 Nintendo 经典迷你超任目录收录日版，Steam App `1173820` 为带简中的 Pixel Remaster，已见购买入口。原版仍按卡带和摘要取样。[任天堂收录目录](https://www.nintendo.co.jp/clvs/soft/) · [卡带校验库](https://github.com/libretro/libretro-database/blob/master/metadat/no-intro/Nintendo%20-%20Super%20Nintendo%20Entertainment%20System.dat) · [复刻版商品](https://store.st.dl.eccdnx.com/app/1173820/?l=schinese) | **低**。沿用 Snes9x，从雪地行军走到纳尔谢首战，测战斗菜单、音乐、原作存档和刷新续玩。 |
| 6 | **《轩辕剑叁外传：天之痕》**。隋末传奇、水墨美术、三人冒险和人物关系，与《仙剑》的叙事和美术最接近。 | **2000 年繁中 Windows 四碟原版 v1.0**。Redump `95549–95552` 列安装、地图与动画碟。Steam App `1638220` 是 2021 年再发行，有简繁中文及购买入口，商品列 DirectX 7、2 GB 可用空间。[发行商商品](https://store.st.dl.eccdnx.com/app/1638220/?l=schinese) · [原盘检索](http://redump.org/discs/quicksearch/xuan-yuan-jian/) · [原版编目](https://github.com/tzengyuxio/cdosgame/blob/main/content/games/cdg-1885.md) | **高**。先用原版安装文件做 Boxedwine 单线程 WASM 原型，再单独检查 Steam 版可执行文件是否适用。核对中文、片头、首战、漏帧、换碟数据和读档。 |
| 7 | **《轩辕剑叁：云和山的彼端》**。回合制队伍冒险，从威尼斯经丝路到大唐，有历史地标和炼妖系统。 | **1999 年中文 Windows DVD 版**。Steam App `2543420` 免费 DLC 明列 1999 DVD 版本，依赖 App `1638230` 本体。Redump `100052` 另记录台湾 20 周年纪念 DVD `1.02DVD`，本轮未比较两份内容。原四碟另有台湾 `1.0` 与大陆 `1.01` 记录。[DVD DLC](https://store.st.dl.eccdnx.com/app/2543420/?l=schinese) · [本体商品](https://store.st.dl.eccdnx.com/app/1638230/?l=schinese) · [原盘检索](http://redump.org/discs/quicksearch/xuan-yuan-jian/) | **高**。沿《天之痕》的单线程运行环境，单独用 DVD 版验证威尼斯开局、首战、影音与存档。先取得可单独启动的目标安装文件，再测加载体积。 |
| 8 | **《秦殇》**。秦末中国背景、人物成长和队伍，主要差别是即时战斗。 | **2002 年 Windows**。中文目标为 Steam App `970500` 所列简体发行。技术对照可用 GOG Windows 英文离线版，或用 Redump 盘号 `94963` 等校验美国英文原版。历史中文试玩档案页面可查，原下载入口已关闭。[中文与英文版本来源](prince-of-qin.md#发行和试玩资源) | **高**。Boxedwine 单线程 WASM，先查基于实际安装目录的加载体积，验证扶苏开局、首战、音画和存档。原作 Windows 图形接口及中文字体均待测。[专项方案](prince-of-qin.md#浏览器运行方案) |

优先级按中文剧情贴近程度、样本可复查性和小站实现工量综合排列。商店页面的可用空间是硬盘要求。浏览器首访量以准备好的实际资源与运行时文件为准。[大宇历年作品](https://www.softstar.com.tw/about/about/about_04-1.aspx) · [先前保存研究](classic-chinese-pc-preservation.md)

## 资源校验

三份 DOS ZIP 均从其保存页所配置的资源地址取得，HTTP 200，实算 SHA-256 与文件名一致，逐文件解压 CRC 通过。文件名固定的是此次可复现的归档样本，DOS 光盘的具体修订和这些包内的简繁文本表现仍待实机核对。两份 SFC/SNES 条目采用 No-Intro DAT 的无头卡带摘要，待取得卡带文件后对照。

| 版本 | 校验值与来源 |
| --- | --- |
| 《枫之舞》DOS ZIP | SHA-256 `388027a5845c7a5fd70c1085ed44b1ca6215ce045bfb9573e6f61b54ffca08f3`。[样本](https://binary.dos.lol/388027a5845c7a5fd70c1085ed44b1ca6215ce045bfb9573e6f61b54ffca08f3.zip) |
| 《轩辕剑贰》DOS ZIP | SHA-256 `3a7dd3ba2c3d5935c4cf4b05180e7fbc420af60b264b7145c1ef05f9fa069dc2`。[样本](https://binary.dos.lol/3a7dd3ba2c3d5935c4cf4b05180e7fbc420af60b264b7145c1ef05f9fa069dc2.zip) |
| 《金庸群侠传》DOS ZIP | SHA-256 `610ab88f06fedd3a137db3f3da5d9ab05551ceef848057f6de1cce6994f698d5`。[样本](https://binary.dos.lol/610ab88f06fedd3a137db3f3da5d9ab05551ceef848057f6de1cce6994f698d5.zip) |
| 《时空之轮》卡带 | 北美 SHA-1 `DE5822F4F2F7A55ACB8926D4C0EAA63D5D989312`。日版 SHA-1 `A82F0FBA9BB111FFD0A878853A4563917D9B67BB`。[No-Intro DAT](https://github.com/libretro/libretro-database/blob/master/metadat/no-intro/Nintendo%20-%20Super%20Nintendo%20Entertainment%20System.dat) |
| 《最终幻想 VI》卡带 | 北美 Rev 1 SHA-1 `057ADA1C641E3E0B3CA34E6E4F4EB1B05A87143A`。日版 SHA-1 `1C6A6DD90D3463F4532202199885A2C0E9A485F6`。[No-Intro DAT](https://github.com/libretro/libretro-database/blob/master/metadat/no-intro/Nintendo%20-%20Super%20Nintendo%20Entertainment%20System.dat) |

## 有趣小站接入方案

| 路线 | 可复用的能力 | 需要补齐的能力 |
| --- | --- | --- |
| **DOS 原程序** | js-dos `v8.5.4` 发行有浏览器播放器，DOSBox 内核为首选。三份档案自带 `.jsdos/dosbox.conf` 与自动启动命令。js-dos 提供本地 OPFS 保存、文件变化写入及 `save()`，可关闭云端功能。本站 PC 播放器已有改键、触屏、启动反馈、全屏和攻略插槽。[js-dos 发行](https://github.com/caiiiycuk/js-dos/releases/tag/v8.5.4) · [播放器 API](https://js-dos.com/player-api.html) · [PC 播放器](../src/components/PcGamePlayer.astro) | 固定并同源托管内核与 ZIP，接入按键和保存，给每个版本单独的存档标识。样本启动前检查存档目录与初始槽，保留可供新玩家使用的原作初始数据。《轩辕剑贰》批处理包含尝试从光驱解包的命令，要复核其对浏览器开局的影响。《金庸群侠传》ZIP 解压后文件总量约 122.6 MiB，优先测低内存手机。 |
| **SFC/SNES 卡带** | 本站已用 EmulatorJS 4.2.3 / Snes9x 跑通《超级大金刚》，有同源内核、加载提示、横竖屏控制和 Pages 子路径验收。[既有接入](classic-console.md) · [同版存档实现](../public/arcade/4.2.3/src/GameManager.js) | 补长篇 RPG 所需的 SRAM 原作存档持久化、导入与导出。即时存档按内核版本和卡带版本识别。为菜单、确认、取消和 Start 提供独立触控提示，以原作存档穿过一次完整刷新。 |
| **Windows 原程序** | Boxedwine 运行 16/32 位 Windows 程序。固定的 26R2 开发源码记载 Web 构建支持 Direct3D 至 9.0c，公开发行 26R1.0 的 Web ZIP 约 116.6 MiB，包含发行包内容。[开发源码](https://github.com/danoon2/Boxedwine/blob/23913b4d0e79a675be4fd455d1329984d91cdbed/README.md) · [公开发行](https://github.com/danoon2/Boxedwine/releases/tag/26R1.0) · [构建说明](https://github.com/danoon2/Boxedwine/blob/master/docs/How-To-Build-Boxedwine.md) | 以可独立启动的原作程序测试位数、旧图形接口、字体、过场、鼠标和存档。先用单线程构建在 Pages 同类静态环境测首局，若必须用多线程则需要跨源隔离响应头。测启动所需实际载荷和平铺资源的可行性，体积接近 Pages 发布站点 1 GB 上限时再评估资源托管。[Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) |
| **kys-cpp 重实现** | 固定源码提供 Emscripten 构建、按需分包、下载进度与 IndexedDB。上游示例使用含 `config/kysmod.ini` 的五合一数据，配置使用 Cifa 时还需对应脚本。[固定源码与数据说明](https://github.com/scarsty/kys-cpp/blob/dac70cba722f06ec07d1248196727006878df94d/readme.md#webassembly) | 先核对对应数据、经典回合制、剧情和开场完整性。选择重实现时在游戏页标明版本及存档格式，保留按游戏和版本隔离的 `SaveId`。 |

先接入《枫之舞》后，在同一次迭代用《轩辕剑贰》验证播放器和存档分界是否通用。为每款选定的原版记录地区、语言、修订、文件摘要和启动命令，用同一套入库资源覆盖开发、验收与上线。根路径与 `/funny-coll/` 子路径分别验证资源、重试、可操作时间、首次下载量、音频和刷新续玩，按实际开局地标写站内提示。手机在 320 px 竖屏、390 px 竖屏、横屏及 iPhone Safari、Android Chrome 真机检查控制和存档。第三方来源保留在本档。[Astro 配置](../astro.config.mjs) · [Pages 工作流](../.github/workflows/pages.yml) · [小站游戏体验技能](../.codex/skills/funny-coll-game-ux/SKILL.md)

本轮验证到商店、编目与模拟器源码，以及三份 DOS ZIP 的实际下载、校验和启动配置。原作购买、目标流程实玩、安装文件比对与真机兼容性待后续验证。

## 第 20 项接入与验收

余下三款 Windows 游戏的版本、资料需求及同源单线程测试见[Windows 经典 RPG 续接](windows-classic-rpg.md)。

2026-12-14 的专项探索已用保留完整 DOS 启动链的两份本机对照样本进入开场对白，并核对了黄金纪念版的安装路线。[《枫之舞》和《轩辕剑贰》的实现探索](xuanyuan-dos.md)

| 顺序 | 进度 | 实机结果与剩余条件 |
| --- | --- | --- |
| 1 | 枫之舞 DOS 样本待补验证图 | 用 js-dos 运行至原版着色验证。按 DOSBox 键码重测并检查鼠标，仍停在验证画面。发行商的 52 页合订说明书已取得，未找到匹配的着色图。后续需要对应光盘的验证卡，或核对可独立开局的再发行安装文件。[发行商手册](https://store.steampowered.com/manual/1508750) |
| 2 | 轩辕剑贰 DOS 样本待补验证图 | 自动批处理进入原版着色验证。需要匹配的原版验证卡或可独立启动的发行版本。 |
| 3 | 金庸群侠传 DOS 版已接入 | 实际运行繁体中文原程序。390×844 Chromium 用触屏进入标题、输入注音姓名、接受初始属性、进入竹屋并触发开场对白。画面、音频、触控和改键复用站内控件。原作存档写入和导入提供浏览器支持，连续存读流程待复验。[页面](../src/pages/jinyong/index.astro) · [浏览器实现](../src/dos/browser.ts) |
| 4 | 时空之轮日版 SFC 已接入 | 日版原卡的 SHA-1 与 No-Intro 一致。实走原版战斗模式、命名和千年祭序章。原机语言为日文，站内提供中文提示。[站内页面](../src/pages/chrono-trigger/index.astro) · [卡带目录](https://yikm.cc/fcgame/24815/) |
| 5 | 最终幻想 VI 日版 SFC 已接入 | 日版原卡的 SHA-1 与 No-Intro 一致。实走原版标题、新游戏和魔大戦序章，已显示纳尔谢实机画面。日文原机和中文开局提示。[站内页面](../src/pages/final-fantasy-6/index.astro) · [卡带目录](https://yikm.cc/fcgame/25053/) |
| 6 | 天之痕 Windows 版待原作安装资源 | 已定位四碟编目及 Steam 发行。Boxedwine 26R1.0 Web 发行大小为 122,244,710 字节，两次下载后仅取得约 25 MiB。原作安装件与可完成首段的 Windows 网页环境仍待取得。 |
| 7 | 轩辕剑叁 Windows 版待原作安装资源 | Steam 路线需要本体与 1999 DVD DLC。仍需可启动的安装目录或安装包，并在 Windows 网页环境验证威尼斯开局。 |
| 8 | 秦殇 Windows 版待原作安装资源 | 中文试玩的原下载已关闭。仍需可启动的简中游戏目录或安装包，及支持目标图形接口的 Windows 网页环境。 |

《金庸群侠传》直接使用调研时校验的 DOS ZIP。本机与发布包使用 js-dos v8.5.4 发行所带 emulators v8.5.3 DOSBox worker。发行 ZIP 的 SHA-256 为 `6cd8a379556ada7da8a6a49d3ba2fde1783ce3e481c1cd645e13ebc83419a5b8`。游戏 ZIP 约 24.9 MiB。《时空之轮》《最终幻想 VI》的英文卡带建议本轮改为已核实的 SFC 日版，卡带字节保留原样并打包为 ZIP。两款均使用已有 EmulatorJS 4.2.3 / Snes9x，回归分别导出 8,192 字节 SRAM。[js-dos 发行](https://github.com/caiiiycuk/js-dos/releases/tag/v8.5.4) · [DOS 内核固定源码](https://github.com/caiiiycuk/emulators/tree/e6f4e5449a5b17ae3ea0fdccfd453c8d299e9ea5) · [开源许可证](../public/dos/8.5.4/LICENSE)

`pnpm exec playwright test tests/browser/classic-rpg.spec.ts` 复测三款游戏的触屏启动、DOS 下载重试及超任 SRAM 导出。用 `node scripts/verify-classic-rpg.mjs https://fun.xiaozhan.info/` 检查三款正式包摘要并从合集打开实机。原作后续剧情、首战、iOS 和 Android 真机待验。[浏览器回归](../tests/browser/classic-rpg.spec.ts) · [复测脚本](../scripts/verify-classic-rpg.mjs)

## SFC 简中剧情版

本站沿用 EmulatorJS 4.2.3 / Snes9x，采用可取得并实测的简中剧情卡带。两份 ZIP 只重打包，保留社区样本的 ROM 字节。原有 ZIP 路径和 ZIP 内文件名继续用于版本校验和存档定位。

| 游戏 | 采用的版本 | ROM SHA-256 | 发布 ZIP SHA-256 |
| --- | --- | --- | --- |
| 时空之轮 | Goldegg《时空之旅》简中 Beta，4 MiB。剧情对白及部分说明为中文，菜单、命名和角色名保留原文。九尾猫大字版可见演示，暂未取得可核验的补丁。[入库来源](https://yikm.cc/fcgame/25279/) · [大字版演示](https://www.bilibili.com/video/BV1tEkZzeEru/) | `ae8006978305850e7b53f412687969483567f920809a4d065a1300dc74a47f5d` | `a947b5397653b207e30438fbe4ea57d375d07088c9e1264c386cb0bb88c539d8` |
| 最终幻想 VI | 勇者汉化组简中幻想版 v1.1，3.5 MiB。发布说明列出全部剧情对白和说明文字的覆盖。菜单、魔法名和道具名沿用日文。[入库来源](https://yikm.cc/fcgame/25285/) · [汉化发布说明](https://www.ffsky.com/article/bc7367_a11734.aspx) | `56a42efc0a22722145145fea262da44bec183f399dcd30a51d338a9539db4b0a` | `45b7b9840c081881cf38b2112795713dbf2831dae3e25160669a3b9670e45bb6` |

- 390×844 Chromium 中，《时空之轮》新档通过战斗模式、命名、母亲的中文对白和一楼交谈。走出家门后保存到第一槽，刷新从标题读回同一世界地图位置。
- 《最终幻想 VI》新档通过魔大战序章和雪地行军，纳尔谢卫兵对白及战斗结算以中文显示。实际完成数场卫兵战斗并到达矿洞。汉化版战斗画面边沿出现细条纹，日版对照的边沿正常，指令和对白所在区域可读。
- 修复 EmulatorJS 退出时卸载存档目录导致的 SRAM 丢失。两款均经页面导入 8,192 字节的 SRAM 样本，刷新后与导入文件逐字节一致。保留原有 `-jp.srm` 文件名以继续接受旧备份。长流程和手机真机待验。[存档回归](../tests/browser/classic-rpg.spec.ts)

`node scripts/verify-classic-rpg.mjs https://fun.xiaozhan.info/ chrono-trigger final-fantasy-6` 核对正式 ZIP 摘要、简中剧情版标识、触屏启动和返回合集。[线上复测脚本](../scripts/verify-classic-rpg.mjs)
