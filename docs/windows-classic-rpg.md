# 三款 Windows 经典 RPG 的网页接入归档

2026-12-15 归档。三款均暂缓上线，等小站积累更成熟的接入方案后再评估。[经典 RPG 接入进度](classic-rpg-games.md#第-20-项接入与验收) · [小站验收模板](game-integration.md)

| 游戏 | 核对的资源规格 | 已验证到的节点 |
| --- | --- | --- |
| 《天之痕》 | v2.03 完整 ZIP 为 1,497,605,851 字节，约 1.50 GB。 | 桌面 Chromium 播放原版开场，走到伏魔山陈辅要求陈靖仇跟上。首战和刷新读档待验。 |
| 《轩辕剑叁》 | 台湾纪念 DVD 1.02DVD 原盘镜像为 3,039,821,824 字节，约 3.04 GB。Steam DVD DLC 的下载大小待查。 | 已核对光盘编目，安装样本和浏览器运行待验。[原盘编目](http://redump.org/disc/100052/) |
| 《秦殇》 | 简中 v1.30 原整理包为 1,233,393,103 字节，约 1.23 GB。完整影音应用 ZIP 约 1.22 GB，启动对照包约 837 MB。 | 浏览器打开游戏窗口，取证时画布仍为黑屏。主菜单、扶苏开局和存读档待验。[测试包与图形对照](prince-of-qin.md#首次验证与公开接入) |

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

26R2 的 Web 启动器支持为不同应用归档分别保存 Wine 可写目录和 D: 盘到 IndexedDB。复测时使用独立的存档标识，从游戏内保存进度后刷新，再从原作菜单读回。多线程构建需要跨源隔离响应头。[Boxedwine Web 构建说明](https://github.com/danoon2/Boxedwine/blob/c9b338ba43cf0c14329dfbda154d29c9c0eed16f/docs/How-To-Build-Boxedwine.md) · [Web 存储说明](https://github.com/danoon2/Boxedwine/blob/c9b338ba43cf0c14329dfbda154d29c9c0eed16f/tools/jenkins/instructions.md#local-build-site)

## 单线程浏览器实测

本机收到的构建 14 归档通过 ZIP 校验，SHA-256 为 `1eed97eb9813aa7d6ac7ba17362caf10bba5fc949f337e1ce7113558cc395739`。配套 Web 文件系统实测 96,710,646 字节，SHA-256 与上游清单一致。归档内 `Web/SingleThreaded/` 的 HTML 引用 `fsfs.js`，该脚本从同一源码提交补齐。[构建清单](https://boxedwine.org/builds/branches/release__26R2/builds/14/build.json) · [文件系统脚本](https://github.com/danoon2/Boxedwine/blob/c9b338ba43cf0c14329dfbda154d29c9c0eed16f/project/emscripten/fsfs.js)

桌面 Chromium 在本机静态子路径 `/funny-coll/windows/` 运行单线程解释器，`crossOriginIsolated` 为 `false`。同源摆放 `Web/SingleThreaded/`、补齐的脚本、重命名为 `boxedwine.zip` 的系统包和试玩 ZIP，按上游试玩清单的 `zipParam`、`exe` 与 `urlParams` 访问 `boxedwine.html`，可复测下列结果。[上游试玩及启动参数](https://boxedwine.org/builds/demos/apps/demos.json)

| 样本 | 实测画面 | 同源 HTTP 响应内容量 |
| --- | --- | --- |
| SkiFree | 显示 Windows 游戏窗口及完整游戏画面。 | 含运行时和系统包约 100 MB。 |
| 《帝国时代》试玩 | 使用上游 `gdi,winxp` 配置，显示 DirectDraw 试玩主菜单。 | 124,875,766 字节。 |
| 《马克思·佩恩》试玩 | 显示 D3D8 启动器，WineD3D 日志确认启用 WebGL 模式。点 Play 切换到 640×480，22 秒后取证画面仍为黑屏，可玩场景待验证。 | 236,360,522 字节。 |

## 网络资源实查与原作初测

| 游戏 | 取得的资源 | 浏览器初测 |
| --- | --- | --- |
| 《天之痕》 | GitHub Release `tianzhihen-203` 的 `TianZhiHen-2.03-HDD.zip`，1,497,605,851 字节。完整 SHA-256 `d555c15514cd21a60755debbbe408090479a45e8a3e6137251b143d495c54b18` 与发布记录一致，314 项 ZIP 条目通过校验。包内有 32 位 `swd3e.exe`、地图与动画。来源清单指向 Internet Archive 的藏经阁 DVD 合集，说明文件也注明整理来源。[GitHub Release](https://github.com/kunruiw1991/tianzhihen-online/releases/tag/tianzhihen-203) · [DVD 合集档案](https://archive.org/details/dvd_20210501) | Boxedwine 26R2 #14 单线程在同源子路径，使用 `gdi,winxp`、640×480、16 位色及工作目录 `C:\files\MAINDIR\swd3e`，显示繁中菜单。鼠标点击「開始遊戲」后出现 `RoleDataBase init Failed.`。包内 `Env.dat` 记录了原安装位置 `e:\SWD3E\swd3e\` 和光驱 `D:\`，路径配置和数据库读取待交叉验证。本机预览传输约 1.60 GB。 |
| 《轩辕剑叁》 | 已核对台湾纪念 DVD `1.02DVD` 的 Redump 光盘档案。3322 和多多的下载镜像返回 404，游民星空下载已关闭，91 单机的历史地址连接超时，IT 猫扑返回 403。已检查的 GitHub 项目提供资料、补丁或重写说明，尚未从其中取得可用的本传安装件。Steam 免费 DVD DLC 需要本体。[台湾 DVD 编目](http://redump.org/disc/100052/) · [3322](https://www.32r.com/soft/33271.html) · [多多软件站](https://www.ddooo.com/softdown/119013.htm) · [游民星空档案](https://www.gamersky.com/Soft/200805/13972.shtml) · [Steam DVD DLC](https://store.steampowered.com/app/2543420/?l=schinese) | 待取得游戏资源。 |
| 《秦殇》 | 完整取得 2004 年简中 v1.30 社区整理包，ZIP 逐项校验通过。第三波发行的早期简中双碟已找到上传条目，附件待取得。[版本、来源与摘要](prince-of-qin.md#简中原盘与可下载样本) | 使用保留开局资源的启动样本。D3D8/WebGL 的 16 位色配置报告像素格式不匹配。32 位色以及 16 位 GDI 模式都打开程序窗口，取证时仍未显示游戏菜单。 |

《天之痕》完整包与《秦殇》完整应用 ZIP 各自已超过 GitHub Pages 的 1 GB 站点上限。两作兼容性仍需通过中文新档、首战和刷新读档验收。[Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## 包体与本机兼容性复测

### 《天之痕》原作复现

1. 校验完整来源 ZIP，在副本中去掉 `MAINDIR/` 这一级，让 `swd3e/swd3e.exe` 位于应用 ZIP 根目录下的 `swd3e/`。将 `swd3e/Env.dat` 从字节偏移 46 开始的 16 字节路径字段从 `e:\SWD3E\swd3e\` 改为等长的 `c:\files\swd3e\`，含结尾空字节。实测副本的 305 个文件中仅该配置的 CRC 改变。启动后从「開始遊戲」进入「起、承、轉、結」，此前的角色数据库初始化报错解除。
2. 命名确认后的文件跟踪显示原程序读取 `E:\swd3e\Video\op.BIK`。把原 `MAINDIR/video/` 下的 31 个影片文件移到 `swd3e/Video/`，并在 Wine 覆盖 ZIP 中添加 `home/username/.wine/dosdevices/e(_colon_).link`，内容为 `/home/username/.wine/dosdevices/c:/files`。E 盘由此指向同一应用 ZIP 的挂载根目录，原版开场影片恢复播放。
3. 设置 `LC_ALL=zh_TW.UTF-8` 后，乱码变为缺字。测试覆盖 ZIP 增加 Windows 字体目录中的本机 Arial Unicode MS，并在 Wine `system.reg` 的字体列表、字体替代与字体链接中配置该字体。角色姓名、过场字卡和陈辅对白恢复可读。恢复评估时用可再发布的繁中字体验证同一场景。
4. 在同源子路径用固定的 Boxedwine #14 与 Wine 系统包启动。以下地址使用本次测试文件名。

```text
/funny-coll/windows/boxedwine.html?app=sky203-layout.zip&overlay=sky-font-test.zip&p=swd3e.exe&w=c%3A%2Ffiles%2Fswd3e&registry=gdi%2Cwinxp&resolution=640x480&bpp=16&wine-override=nomono&env=%22LC_ALL:zh_TW.UTF-8%22
```

从「開始遊戲」进入标题第二层，在「起」按空格并确认默认命名。播放原版影片后可按 Esc 进入伏魔山，实测走到陈辅要求陈靖仇跟上。「承」可打开原版读档界面。首战、新档写入和刷新读回尚待验证。

影片重排后的应用 ZIP 为 1,503,400,377 字节，SHA-256 为 `1e8d1e0f43a229791cae8ba00d27ae44af8da451a4e3cbaa64ebe8e6e7ffd4f3`。包含字体与运行时的本机首访同源响应共 1,620,184,591 字节。

### 《轩辕剑叁》安装与复测起点

台湾纪念 DVD 档案 Redump `100052` 的镜像 SHA-1 为 `f741304ef99bb52af431d90b33c74088497d93cd`，可用于同版实体盘镜像核对。使用 Steam 时记录本体 `1638230` 与 DVD DLC `2543420` 的实际安装版本。取得安装件后先核对完整安装目录、启动程序和存档，再用同一单线程环境从赛特的威尼斯新档验证影片、首战和第一槽刷新读回。浏览器参数待目标版本实测后确定。[台湾纪念 DVD](http://redump.org/disc/100052/) · [Steam DVD DLC](https://store.steampowered.com/app/2543420/?l=schinese)

## 恢复评估时的验证顺序

- 《天之痕》从已复现的伏魔山对白继续，补测方向与点地控制、首战和原作存档。《秦殇》先用同一简中整理包做原生 Windows 对照，再按启动、显示模式、图形设备初始化和主菜单逐段比较。《轩辕剑叁》先取得并校验可独立启动的中文安装目录。[秦殇复测](prince-of-qin.md#完整影音与原程序对照)
- 用首访字节数、可操作时间、峰值内存和重访续玩比较整包与未来的按需读取方案。当前 CDN 和本地选包流程已在 DOS、仙剑和街机播放器验证，Windows 的 GB 级归档缓存、浏览器内存和移动端运行仍待实测。[大文件交付与复测](game-integration.md#超过-50-mb-的游戏资源)
- 接入方案成熟后，用同一版本资源从合集走中文开局、首战、原作存档及刷新读回，再决定首发版本及交付方式。两款实测完整应用 ZIP 各自超过当前 Pages 的 1 GB 站点上限。[经典游戏验收](game-integration.md#经典游戏接入与验收) · [Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
