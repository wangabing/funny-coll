# 三款 Windows 经典 RPG 的版本与网页运行

2026-12-15 核对发行商商店、社区源码和 Boxedwine 公共构建。按《天之痕》《轩辕剑叁》《秦殇》的顺序验收。仓库、既有测试样本、默认 Steam 游戏库和下载目录中未识别出三款 Windows 原作的安装包或安装目录。三作开局及刷新存档待实测。[原顺序与已有接入](classic-rpg-games.md#第-20-项接入与验收) · [小站验收模板](game-integration.md)

## 1. 轩辕剑叁外传：天之痕

- **首选样本**为已确认能在 Windows 启动的 V2.03 中文完整安装目录。原版最小安装在访问地图或播放影片时仍会读碟，使用原盘时要准备安装、地图和动画四碟。Redump 的 `95549–95552` 可用于核对对应的繁中初版原盘，安装后的 V2.03 主程序和资料另作摘要。实际验证应包含中文字体、原版 640×480 画面、开场影片、首战及原作存档。原版画面、字体与最小安装行为来自重写项目对原版的记录。[原盘编目](http://redump.org/discs/quicksearch/xuan-yuan-jian/) · [原版与重写差异](https://github.com/Ouroboros/OpenSWD3e/blob/9bc2b0edc3f6f8297af9d5c434091d9e61707d3d/README.md#和原版相比)
- **正式数字版**为方块游戏与大宇资讯于 2021 年发行的 Steam `1638220`，支持简繁中文，商店标注 Windows 10、DirectX 7 和 2 GB 可用磁盘。元数据无试玩条目，唯一 DLC `1692260` 为付费原声音乐。可使用已有的完整 Steam 安装目录做兼容性对照。可执行文件的实际位数、对 Steam 客户端的依赖及首访传输量须用文件和启动结果核对。[商店](https://store.steampowered.com/app/1638220/?l=schinese) · [商店 API](https://store.st.dl.eccdnx.com/api/appdetails?appids=1638220&l=schinese) · [原声 DLC](https://store.steampowered.com/app/1692260/)
- **OpenSWD3e 可用于原作资料核对。** 项目以 CD V2.03 为基准，作者说明同版本 DVD 和 Steam 的资料也可读取，Steam 存档与重写版不兼容。源码的 CMake 依赖 SDL3 和 FFmpeg，仓库未附 LICENSE，v0.1.0 提供的是 Windows 可执行程序，仍需原作资料。公开源码尚无 Emscripten 构建，浏览器性能与完整流程均待测。社区另有 HTML/JS 重做的序章与符鬼玩法，作者提供的 Windows 硬盘整理件未核实发行来源。[固定源码](https://github.com/Ouroboros/OpenSWD3e/tree/9bc2b0edc3f6f8297af9d5c434091d9e61707d3d) · [OpenSWD3e v0.1.0](https://github.com/Ouroboros/OpenSWD3e/releases/tag/v0.1.0) · [序章重做说明](https://github.com/kunruiw1991/tianzhihen-online/blob/ea41ef1ba4495edce07461941f9c453acaa0d69f/README.md)

## 2. 轩辕剑叁：云和山的彼端

- **首选样本**为 1999 DVD 版的完整中文安装目录。Steam `2543420` 为简繁中文、DirectX 7 的免费 DLC，商店要求拥有及安装付费 Windows 本体 `1638230`。本体为 2023 年再发行，另支持英语。实体 DVD 可作为安装来源，保留光盘版或 DLC 的明确标识以便核对执行文件和存档。先验证可直接运行的程序、场景、原作菜单与首战、保存到第一槽及刷新后读回。开局以赛特所在的威尼斯场景为准。[本体商店 API](https://store.st.dl.eccdnx.com/api/appdetails?appids=1638230&l=schinese) · [DVD DLC 商店](https://store.steampowered.com/app/2543420/?l=schinese) · [原盘与 DLC 基线](classic-rpg-games.md#第-20-项接入与验收)
- Steam 本体元数据无试玩条目。本次找到的 `Sword3eRemake` 搜索结果宣称包含《轩辕剑叁》与《天之痕》，固定提交仅有 README，公开发布列表为空。能独立开局的试玩或浏览器重写暂未找到。[Steam 本体 API](https://store.st.dl.eccdnx.com/api/appdetails?appids=1638230&l=schinese) · [Sword3eRemake 文件树](https://github.com/swdwiki/Sword3eRemake/tree/43344e2d4bab85f8da4a8571d8716948bc4ce50d) · [发布列表](https://github.com/swdwiki/Sword3eRemake/releases)

## 3. 秦殇

- **怀旧简中样本**优先取 2002 年中国大陆发行的完整安装目录。Steam `970500` 是目标在线 2022 年发行的简中重上架版本，含简中语音，发行说明明确调整了分辨率并支持窗口和 1080p。2026-12-15 商店 API 在 `cc=cn` 下返回人民币 6 元，实际购买入口取决于账号地区。Steam 商店 API 标注 DirectX 7，实际图形调用以目标版本的可执行文件和游戏表现为准。GOG 英语离线版可用于技术对照。[开发商年表](https://www.object.com.cn/incident.html) · [简中商店](https://store.steampowered.com/app/970500/?l=schinese) · [中国大陆商店 API](https://store.st.dl.eccdnx.com/api/appdetails?appids=970500&cc=cn&l=schinese) · [GOG 英文版元数据](https://api.gog.com/products/1273860392?expand=description)
- Steam 简中元数据无试玩条目。2002 年中文试玩档案仍保留目标软件署名的要求和 231 MB 标记，下载关闭。说明要求 DirectX 8.0，人物上限 15 级。取得对应安装件后，需要在扶苏开局核对简中对白、鼠标点地行走与即时战斗、完整画面和刷新读档。历史试玩的 RGB565 说明及 GOG 引擎文档中的 D3D8 给出了优先验收项，对不同发行分别验证。[中文试玩档案](https://down.gamersky.com/pc/200208/50.shtml) · [GOG 引擎分析](https://github.com/vs-sr-dev/pc-princeofqin-doc/blob/main/docs/02-engine-architecture.md) · [秦殇专项记录](prince-of-qin.md)

## Boxedwine 26R2 网页验证候选

| 文件 | 核对结果 |
| --- | --- |
| 26R2 发布分支公开构建 14 | 2026-12-15 的构建索引报告成功，源码 `c9b338ba43cf0c14329dfbda154d29c9c0eed16f`，归档 65,270,485 字节。源码支持 Web Direct3D 至 9.0c。GitHub Releases 查询仍显示 26R1.0 为最新正式发行。[公开构建索引](https://boxedwine.org/builds/) · [构建 14 归档](https://boxedwine.org/builds/branches/release__26R2/builds/14/artifacts/build-14.zip) · [固定源码](https://github.com/danoon2/Boxedwine/blob/c9b338ba43cf0c14329dfbda154d29c9c0eed16f/README.md) · [GitHub 发行](https://api.github.com/repos/danoon2/Boxedwine/releases/latest) |
| Wine 11.0 v64 Web 文件系统 | 发行清单列 96,710,646 字节与 SHA-256 `ac2eec973baef0bba04327dd34fd450e43cdab6db0ee113de95b4c7f9b56fc00`。完整 Wine 文件系统列 216,601,909 字节。此处为固定源码清单所列值，浏览器实际传输量、内存占用及兼容性待测。[发行清单](https://github.com/danoon2/Boxedwine/blob/c9b338ba43cf0c14329dfbda154d29c9c0eed16f/tools/buildWine/webgl_filesystems.json) · [Web 文件系统](https://boxedwine.org/v2/26R2/TinyCore15Wine11.0-web.zip) |

Boxedwine 的公开试玩页列出同一构建的单线程解释器、单线程 JIT 和两种多线程启动方式，并有 1997 年《帝国时代》试玩（DirectDraw）及 2001 年《马克思·佩恩》试玩（Direct3D 8）。这两款试玩可分别验证运行环境的两类图形路径。源代码还记载，公开构建站默认仅保留每分支最近五次构建。复测应留存通过验证的构建和文件系统摘要。[上游公开试玩](https://boxedwine.org/builds/demos/) · [试玩清单](https://boxedwine.org/builds/demos/apps/demos.json) · [构建保留规则](https://github.com/danoon2/Boxedwine/blob/c9b338ba43cf0c14329dfbda154d29c9c0eed16f/tools/jenkins/instructions.md#jenkins-publish-script)

26R2 的 Web 启动器支持为不同应用归档分别保存 Wine 可写目录和 D: 盘到 IndexedDB。首轮在同源静态环境用单线程解释器或单线程 JIT，记录首访下载量、可操作时间、开场音频、中文渲染与原作存档刷新读回。每个版本用独立存档标识。多线程构建需要跨源隔离响应头，真机也要验证音频和内存。按实际载荷评估 Pages 单站 1 GB 上限。尚未取得三款原作样本，确认可执行文件、中文开局、首战和续玩后再选入库版本。[Boxedwine Web 构建说明](https://github.com/danoon2/Boxedwine/blob/c9b338ba43cf0c14329dfbda154d29c9c0eed16f/docs/How-To-Build-Boxedwine.md) · [Web 存储说明](https://github.com/danoon2/Boxedwine/blob/c9b338ba43cf0c14329dfbda154d29c9c0eed16f/tools/jenkins/instructions.md#local-build-site) · [Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## 单线程浏览器实测

本机收到的构建 14 归档通过 ZIP 校验，SHA-256 为 `1eed97eb9813aa7d6ac7ba17362caf10bba5fc949f337e1ce7113558cc395739`。配套 Web 文件系统实测 96,710,646 字节，SHA-256 与上游清单一致。归档内 `Web/SingleThreaded/` 的 HTML 引用 `fsfs.js`，该脚本从同一源码提交补齐。[构建清单](https://boxedwine.org/builds/branches/release__26R2/builds/14/build.json) · [文件系统脚本](https://github.com/danoon2/Boxedwine/blob/c9b338ba43cf0c14329dfbda154d29c9c0eed16f/project/emscripten/fsfs.js)

桌面 Chromium 在本机静态子路径 `/funny-coll/windows/` 运行单线程解释器，`crossOriginIsolated` 为 `false`。同源摆放 `Web/SingleThreaded/`、补齐的脚本、重命名为 `boxedwine.zip` 的系统包和试玩 ZIP，按上游试玩清单的 `zipParam`、`exe` 与 `urlParams` 访问 `boxedwine.html`，可复测下列结果。[上游试玩及启动参数](https://boxedwine.org/builds/demos/apps/demos.json)

| 样本 | 实测画面 | 同源 HTTP 响应内容量 |
| --- | --- | --- |
| SkiFree | 显示 Windows 游戏窗口及完整游戏画面。 | 含运行时和系统包约 100 MB。 |
| 《帝国时代》试玩 | 使用上游 `gdi,winxp` 配置，显示 DirectDraw 试玩主菜单。 | 124,875,766 字节。 |
| 《马克思·佩恩》试玩 | 显示 D3D8 启动器，WineD3D 日志确认启用 WebGL 模式。点 Play 切换到 640×480，22 秒后取证画面仍为黑屏，可玩场景待验证。 | 236,360,522 字节。 |

三款原作的文件和实际首访量待确认。取得可启动的完整游戏包后，按原顺序验证简繁文字、开局、首战和原作第一槽刷新读回，再决定公开资源的交付方式。
