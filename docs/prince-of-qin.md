# 《秦殇》原版资源与网页接入评估

2026-12-15 归档。目标版本为 2002 年 Windows 简体中文单机原作，当前暂缓上线。[三款 Windows 游戏归档](windows-classic-rpg.md)

已找到第三波简中双碟的存档记录和能返回游戏文件的中文硬盘整理包。优先核对原盘或能追溯到原盘的安装目录，使用现有 Boxedwine 构建测试开局和存档。[浏览器运行基线](windows-classic-rpg.md#单线程浏览器实测)

## 发行和试玩资源

| 资源 | 核实结果 |
| --- | --- |
| 《秦殇》本传 | 目标软件年表记载中文版于 2002 年 7 月上市、英文版于同年 8 月在北美发行，并列出代理发行商 Strategy First。年表另列《复活-秦殇前传》《天骄－秦殇世界》及 2018 年的重制版立项。开发商 PC 游戏目录把本传和前传列为两个作品。[目标软件大事年表](https://www.object.com.cn/incident.html) · [开发商 PC 游戏目录](https://en.object.com.cn/pcgame.html) |
| Steam | 两个 Windows 商品条目均从商店镜像核实了详情。App 970500 由目标在线发行，支持简体中文、窗口化和 1080p。App 1717410 由 Strategy First 发行，支持英语和俄语，要求 DirectX 9。两者均列出 2 GB 可用磁盘空间，实际下载量待测。全球商店详情直连超时，蒸汽平台的 970500 页面提示当前地区不可用。[中文商店](https://store.steampowered.com/app/970500/) · [中文详情镜像](https://store.st.dl.eccdnx.com/app/970500/?l=schinese) · [英文商店](https://store.steampowered.com/app/1717410/) · [英文详情镜像](https://store.st.dl.eccdnx.com/app/1717410/?l=english) |
| GOG 英文版 | 美区查询下读到真实商品详情，产品 API 返回英文，目录 API 确认开发商 Object Software、发行商 Strategy First 和 Windows 平台。商品页提供免 DRM 的离线安装方式，列出 Windows 7/8/10、支持 DirectX 7 的显卡和 DirectX 9。普通商品链接在本次访问时跳转到 GOG 目录，购买可用性需看所在地区。[商品页](https://www.gog.com/en/game/prince_of_qin?countryCode=US) · [产品 API](https://api.gog.com/products/1273860392?expand=description) · [目录 API](https://catalog.gog.com/v1/catalog?limit=24&query=Prince%20of%20Qin) |
| 2002 年中文试玩 | 游民星空档案标注 231 MB，保留目标软件署名的说明，要求 DirectX 8.0，试玩角色上限 15 级，显示模式要求 RGB565。页面可访问，下载区显示已关闭。[中文试玩档案](https://down.gamersky.com/pc/200208/50.shtml) |
| 网页试玩和重实现 | 已查开发商目录、中文及英文关键词、Play CLASSIC games、Boxedwine 游戏搜索和 GitHub，未找到可直接玩的本传网页版。社区有 MIT 许可的资源格式阅读工具，需提供自己安装的原作。OpenSourceQin 的 README 将其列为早期规划中的致敬项目，许可待定。[网页游戏目录检索](https://playclassic.games/?s=Prince+of+Qin) · [Boxedwine 检索](https://www.boxedwine.org/?s=Prince+of+Qin) · [资源格式说明](https://github.com/vs-sr-dev/pc-princeofqin-doc) · [OpenSourceQin](https://github.com/liyuanqiu/osqin) |

## 简中原盘与可下载样本

| 来源 | 下载与版本证据 |
| --- | --- |
| 第三波简中 2CD | 远景论坛 2015-03-25 的上传条目题名明确写有第三波发行、双碟、简体中文版及光盘镜像。条目和归档路径当前返回 JavaScript 访问验证，附件和摘要待核实。Redump 英文题名检索返回美国、波兰和日本光盘，简繁题名检索未列出中国大陆原盘。[原上传条目](https://bbs.pcbeta.com/viewthread-1587547-1-1.html) · [Redump 英文题名](http://redump.org/discs/quicksearch/prince-of-qin/) · [Redump 简中题名](http://redump.org/discs/quicksearch/%E7%A7%A6%E6%AE%87/) |
| 多多软件站中文单机版 | 页面标为简中 v1.30 免安装。四个镜像均返回 HTTP 206 和 ZIP 文件头，完整下载返回 HTTP 200，收到 1,233,393,103 字节，3,568 个 ZIP 条目逐项通过 CRC。SHA-256 为 `0f76393fc21e89fb159dadf5267fd013e12dc4532a204cc219083b3de7ef1665`。归档含目标软件署名的 v1.30 中文说明和社区的窗口补丁。它可用于兼容性验证，首发原盘的安装数据待取。[发布页](https://www.ddooo.com/softdown/835.htm) |
| 乐游网中文免安装版 | 文件响应 HTTP 200，长度 908,211,233 字节，读取的文件头为 RAR v4。已读取 `qinshang` 目录中的 `data`、`Dlg` 和 `EasyRPG.dll`，在镜像传输数分钟后停止下载。完整归档摘要和游戏版本待核。[发布页](https://www.962.net/rpg/3240.html) |
| 其他目录 | 3DM 两个条目均显示暂无资源。GitHub 仓库检索可见资源读取工具、数据资料、字体补丁和早期重写，检索命中的同名仓库含 README 和单个 HTML 文件。Internet Archive API 本机连接超时，仍待核对档案。[3DM 硬盘版](https://dl.3dmgame.com/pc/20114.html) · [3DM 免安装版](https://dl.3dmgame.com/pc/51403.html) · [GitHub 仓库检索](https://github.com/search?q=%E7%A7%A6%E6%AE%87+OR+%22Prince+of+Qin%22&type=repositories) · [同名仓库](https://github.com/foukenma/prince-of-qin) · [Internet Archive 搜索](https://archive.org/search?query=title%3A%22Prince+of+Qin%22) |

整理包内的目标软件署名说明日期为 2004-04-05，记载简中 v1.30、光盘 A 安装及光盘 B 游戏，要求 640×480 16 位色和 DirectX 8.0。`poq.exe` 是 32 位 x86 Windows 程序，两份同名程序的 PE 时间戳均为 2004-04-02，主程序 SHA-256 为 `f26cc6e60661f5c48c397d7a95e4f39647e1f1f16a0a0e4399d2ed997ec0de40`，随附 `.bak` 为 `c1b9c77c2af8a568673e697935150e7ef893ac54b7a670cd6f146240cc6c5495`。`Gfx3d.dll` 导入 `d3d8.dll` 和 `DDRAW.dll`。新浪保留 7,100 KB 的 v1.30 升级补丁条目，此次下载主机未能解析。[整理包发布页](https://www.ddooo.com/softdown/835.htm) · [升级补丁存档](https://games.sina.com.cn/downgames/updatex/pcgames/2005/04/0886009.shtml)

## 浏览器运行方案

本站用 Astro 静态输出和 GitHub Pages，JavaScript 在浏览器加载 JSNES 卡带或 FBNeo 街机文件。可以复用目录卡片、加载提示、重试和统计，Windows 运行环境需要独立播放器。[Astro 配置](../astro.config.mjs) · [Pages 工作流](../.github/workflows/pages.yml) · [接入模板](game-integration.md)

| 方案 | 判断 |
| --- | --- |
| Boxedwine WebAssembly | **优先验证。** Boxedwine 用 Wine 运行 32 位 Windows 应用。已取得支持最高 Direct3D 9.0c 的 26R2 浏览器构建。用 Wine 的 `gl` 预设验证 Direct3D 8，另以 `gdi` 预设对照 DirectDraw。游戏的 RGB565、视频、中文、音频和存档兼容性需实测。[公开构建与浏览器实测](windows-classic-rpg.md#单线程浏览器实测) · [26R2 启动参数](https://github.com/danoon2/Boxedwine/blob/c9b338ba43cf0c14329dfbda154d29c9c0eed16f/project/emscripten/boxedwine-shell.js) · [GOG 版引擎分析](https://github.com/vs-sr-dev/pc-princeofqin-doc/blob/main/docs/02-engine-architecture.md) |
| v86 装 Windows | 可在浏览器启动 Windows 98 等系统。上游列出的模拟显卡为 VGA/SVGA，Windows 9x 指南注明 VBE9x 驱动缺少 DirectX 和 DirectDraw 支持，另一驱动也有兼容问题。原作的图形需求使该路线优先级较低。[v86 说明](https://github.com/copy/v86) · [Windows 9x 指南](https://github.com/copy/v86/blob/master/docs/windows-9x.md) |
| Windows 服务端串流 | 客户端可从本站网页进入，运行原作、视频编码和存档在另设的服务端完成。需要有权用于该用途的游戏和系统，以及独立的会话算力和网络。现有 Pages 部署只提供静态网页和资源。 |
| 原创网页短篇 | 如果主要目标是移动端即玩，可以独立实现等距点地移动、五行相克和掉装，先做一个场景、一场战斗，用原创或明确授权的美术和音频。游玩的是新作品，定位可以是受《秦殇》启发的秦末题材 ARPG。[本站接入模板](game-integration.md) |

Boxedwine 提供单线程和多线程 Web 构建。多线程要求跨源隔离响应头，正式站首页本次 HTTP 200 响应未见这些头。可先在本机用单线程构建验证游戏；如需多线程或 AudioWorklet，再评估能配置对应响应头的播放器托管。[Boxedwine 构建说明](https://github.com/danoon2/Boxedwine/blob/master/docs/How-To-Build-Boxedwine.md)

社区对 GOG 版安装目录的盘点约为 3 GiB，其中约 1.18 GiB 为附带的旧安装器。GitHub Pages 发布站点上限 1 GB，月带宽软限制 100 GB。若完整下载历史试玩档案标注的 231 MB，8 Mbps 下仅下载约需 4 分钟。简中 v1.30 的本机传输统计见下文，可玩首关的用量待实测。[安装目录盘点](https://github.com/vs-sr-dev/pc-princeofqin-doc/blob/main/docs/01-overview.md) · [Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## 首次验证与公开接入

从已校验的 v1.30 整理包生成两份本机 Boxedwine 应用 ZIP，均逐项通过 CRC。两份都保留单机主程序和依赖、清空随包用户记录并剔除截图、社区启动工具和图形代理。归档根目录内是 `poq.exe`，对应 Wine 工作目录 `C:\files`。首测配置为 640×480、16 位色和 `gl,winxp`，游戏原附 `POQ.ini` 设置 `PlayIntro=0`。[Boxedwine 运行基线](windows-classic-rpg.md#单线程浏览器实测)

| 本机样本 | 内容与大小 | SHA-256 |
| --- | --- | --- |
| `qin-v130-boot.zip` | 836,547,608 字节，保留场景、字体、全部音效和 7 首开局及战斗音乐。影片与其余音乐未装入该副本。 | `47ea2948342f515ac5b777dd5f40af93edc0d31572f3cee83bb0d64c51cb4782` |
| `qin-v130-full.zip` | 1,223,300,999 字节，保留全部影片、音乐及音效。单个应用 ZIP 已超过 Pages 站点上限。 | `491ac372eed5c26580ffe92c89e528b02695fcbe7456684cafe73c160ba080d5` |

1. 用已取得的简中 v1.30 整理包验证浏览器兼容性，核对字体、对白和文件编码。第三波简中原盘取得后用同一流程复验，英语 GOG 离线版可用于图形对照。
2. 使用固定源码版本构建 Boxedwine 网页播放器。桌面 Chromium 从打开页面走到标题、新游戏、可控制扶苏、完成战斗和读档，记录首访下载量、可操作时间、画面、音频和帧率。任何需手动安装或切换到系统桌面的步骤都记录在案。
3. 按通过验证的版本设计公开入口。优先验证下载失败重试、刷新续玩、Android Chrome 和 iPhone Safari 的触控及内存占用。评估首关实际载荷后决定资源托管方式。

### v1.30 启动初测

桌面 Chromium 以 Boxedwine 26R2 #14 单线程运行 `qin-v130-boot.zip`。三次均以 `poq.exe` 启动，640×480，首次同源传输含内核和 Wine 约 937 MB。WebGL 16 位色报告 `Failed to find a suitable pixel format`。WebGL 32 位色与 GDI 16 位色打开了窗口，取证仍是黑屏。中文主菜单、扶苏开局和存读档待验证。测试已关闭本机临时预览。[环境与三作对照](windows-classic-rpg.md#网络资源实查与原作初测)

### 完整影音与原程序对照

使用完整影音 ZIP，换回整理包随附的 `poq.exe.bak` 和 `EasyRPG116.dll.bak`。对比两份应用 ZIP 的 3,371 个文件条目，只有这两个文件的 CRC 改变。Chromium 使用同一 Boxedwine 构建、640×480、WebGL 32 位色和 Windows XP 预设，窗口出现后继续等待 33 秒，取证时画布仍是黑屏。全部同源响应约 1.32 GB，打开页面至取证约 65 秒。

整理包说明中的窗口补丁会改动两处启动分支。另用打过窗口补丁的主程序、整理包自带的 cnc-ddraw 及其 GDI 渲染做对照，Wine 的 DirectDraw 加载顺序设为原生优先，窗口出现 33 秒后仍为黑屏。两轮均未显示游戏菜单。扶苏开局、首战和刷新读档待验证。下一步需要在兼容的 Windows 环境确认该整理包能正常开局，供浏览器图形和启动问题对照。

复测入口为 `boxedwine.html`，使用 `p=poq.exe`、`w=c:/files`、`registry=gl,winxp`、`resolution=640x480`、`bpp=32` 和 `wine-override=nomono`。备份对照包将 `poq.exe.bak` 与 `EasyRPG116.dll.bak` 还原为相应文件名。cnc-ddraw 对照将 `ddraw.dll`、`ddraw.ini` 放回归档根目录，设置 `renderer=gdi`、窗口居中及游戏请求的原始尺寸。启动时以 `env=%22WINEDLLOVERRIDES:ddraw=n,b%22` 指定 DirectDraw 加载顺序。两个完整应用对照在同源预览中分别传输 1,323,485,120 和 1,323,794,517 字节，截图分别在打开页面约 65.4 和 65.2 秒取得。这个时间是黑屏取证时点。
