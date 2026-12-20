# 《传奇 / Legend of Mir 2》网页项目调研

更新于 2026-12-16。本文只记录公开的一手项目页面、README、源码树、Release 和 GitHub API 页面，目标是判断候选项目能否直接运行，以及迁移到本项目的 Astro + GitHub Pages 小站需要多少工作。

## 核验范围与限制

2026-12-15 已查阅下列项目的 GitHub 一手页面和仓库元数据。2026-12-16 当前工作回合的外网 DNS 无法解析，无法重新请求 GitHub、Release 下载或在线 Demo，因此没有把本轮无法重新打开的页面写成“已现场复测”。以下事实沿用已保存的来源记录，在线入口、下载链接和最新提交仍应在真正接入前重新打开。凡是没有一手页面明确给出的在线 Demo、构建产物或版本，均标为“未核实”。

《热血传奇》官方 1.76 回顾把“重装在线”与战士、法师、道士和六套 40 级重装联系起来。官方现行客户端下载页同时提供支持 1.76 秒卡版的 Windows 套件，页面列出的完整套件是 15 个文件、26.29 GB，这个数字不等于网页首段所需资源体积。[官方 1.76 回顾](https://actmir2.web.sdo.com/project/banben/mir2_176/index.html) · [官方下载页](https://mir2.sdo.com/web7/download.html)

## 快速结论

| 项目 | 可运行入口或产物 | 前后端形态 | Astro/GitHub Pages 成本 | 当前判断 |
| --- | --- | --- | --- | --- |
| [`ytc9527/mir2-web-game`](https://github.com/ytc9527/mir2-web-game) | 固定提交中的单个 `index.html`，本机测得 14,661,519 字节，Canvas 和内嵌图片均在文件内 | 浏览器内单机，`localStorage` 自动存档 | 低。可作为静态资源接入，需处理 Pages 子路径和素材权利 | 唯一已核对到可离线打开并完成一轮战斗、刷新续玩的网页候选。代码 MIT，素材权利仍归原权利方 |
| [`whatgaohui/cangyue-chronicle-game`](https://github.com/whatgaohui/cangyue-chronicle-game) | Next.js 项目，README 给出 `npm run dev` 和 `npm run build`，使用 Canvas 与 SQLite | 浏览器单机或弱联网，Prisma 保存本地存档 | 中。需要 Node 服务和 SQLite，前端可以拆成静态但要重写存档接口 | 传奇风格原创世界，功能完整度尚可，不能直接当作 1.76 客户端 |
| [`fq393/mir2-web`](https://github.com/fq393/mir2-web) | Cocos Creator 工程，需要本地构建，未核实公开 Release 或在线 Demo | Cocos 2D 网页客户端 + Crystal/.NET 8 服务端 + Python 静态服务 + WebSocket 接入层 | 高。Pages 只能放前端和静态文件，服务端、网关、存档和 TLS 需另部署 | 适合研究地图块、动作和在线协议，不能按静态网页直接发布 |
| [`c2kaka/mir2`](https://github.com/c2kaka/mir2) | README 描述 OpenMir2 配套方案，未核实公开 Web 构建产物或在线 Demo | OpenMir2 服务端、MySQL 和 WebSocket 网关，仓库记录比奇、洞穴、技能及存档流程 | 高。需要常驻服务、数据库、网关和外部存档 | 适合规则和服务端对照，接入前需重新核对构建步骤与素材来源 |
| [`Suprcode/Crystal`](https://github.com/Suprcode/Crystal) | GitHub Release 有 Windows 引擎包，最新已核对版本 `v2023.05.19.00` 的 ZIP 为 21,658,719 字节 | .NET Windows 客户端、Crystal 服务端和数据库，客户端为 WinForms/DirectX 方向 | 很高。没有浏览器客户端，需重写渲染、输入、网络和存档边界 | 原生引擎和协议参考，不是可直接放 Pages 的网页包 |
| [`DwBeta/OpenMir2`](https://github.com/DwBeta/OpenMir2) | 代码仓库，无已核实 Web Release，`releases/latest` 曾返回 404 | C# 登录、角色、数据库、游戏服务和网关，另需 Delphi XE 10.4+ 编译客户端及基础数据 | 很高。服务端可另部署，浏览器客户端仍需重做 | MIT 文件不能单独证明翻译来源、素材和数据可以公开分发 |
| [`suyinglei66/openmir2-retro`](https://github.com/suyinglei66/openmir2-retro) | Windows 本机方案，未核实浏览器产物 | .NET、MariaDB、网关和原生客户端 | 很高。适合作为桌面对照环境 | 不是 WebGL/Cocos/WebAssembly 交付 |
| [`haoxu-dev/mir2-mobile`](https://github.com/haoxu-dev/mir2-mobile) | Unity/团结引擎 Android APK `p2core.apk`，Release `v1.76.20261130` 标为 837,705,357 字节 | Android 客户端内嵌服务端 | 不适合 Pages。需要 Android 分发或重新导出 WebGL | 可作单设备玩法参考，APK 和原始素材未在本机实测 |
| [`jootm2/jootm2`](https://github.com/jootm2/jootm2) | Java 服务端示例，未核实网页客户端 | Netty 连接 SQLite，保存账号和角色，偏 1.80 风格 | 高。只能参考存档服务，不能直接作为网页游戏 | 可作 SQLite 存档 API 的架构对照 |

按“现成内容最多”排序，第一验证对象应改为 `c2kaka/mir2`。按该仓库保存的 README 和 Compose 配置，它已经把浏览器客户端、OpenMir2 引擎、MySQL 和 .NET WebSocket 网关放在同一个工程中，README 还列出 570 张可解析地图、比奇至多张洞穴地图、三职业、装备和技能窗口、魔法盾、治疗、交易、行会和任务等流程。它的入口是本地 `play.html`，启动仍需构建前端、准备数据、启动数据库、引擎和网关，当前没有可直接复制到 Astro `public/` 的完整静态发行物。[项目 README](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/README.md) · [Compose 服务](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/compose.yaml)

按“启动最简单”排序，`ytc9527/mir2-web-game` 仍然最省事。按“浏览器成品形态”排序，`c2kaka/mir2` 和 `jootm2/jootm2` 都需要后端，`fq393/mir2-web` 需要 Cocos 构建和 Crystal 服务端，`cangyue-chronicle-game` 能用 Next.js 加 SQLite 直接启动，但它是传奇风格原创世界，不能直接当作 1.76 版本。以上候选都还没有在当前回合重新下载并启动，只有 `ytc9527` 有本机断网战斗和刷新续玩的记录。

## 运行方式记录

- `ytc9527/mir2-web-game` 的入口是仓库根目录的 `index.html`。它没有被核实为需要 npm、数据库或服务端的项目，实际部署时应由静态 HTTP 服务提供该文件，浏览器在页面内运行规则和 `localStorage` 存档。README 未在已保存记录中给出独立 Release 或 Demo。[固定入口](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/index.html) · [README](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/README.md)
- `fq393/mir2-web` 的已核对前置工具是 macOS、Node 24+、Python 3.10+、Git、curl 和 Cocos CLI。实际运行要同时提供 Cocos 网页构建、Python 静态服务、Crystal/.NET 8 服务端和 WebSocket 接入层，精确脚本命令与公网 Demo 在本轮无法重新打开。[项目 README](https://github.com/fq393/mir2-web) · [后端架构](https://github.com/fq393/mir2-web/blob/main/docs/backend-architecture.md)
- `c2kaka/mir2` 的已保存运行形态是 OpenMir2、MySQL 和 WebSocket 网关。README 的当前启动命令、数据库初始化和前端构建产物需要重新核对，不能把仓库地址当作可点击即玩的网页入口。[固定版本 README](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/README.md)
- Crystal 需要按 .NET Windows 客户端、服务端项目和 Crystal.Database 数据初始化运行。OpenMir2 需要其 C# 服务端组件、基础数据，并另用 Delphi XE 10.4+ 编译客户端。两者都没有已核实的浏览器启动命令或静态 Web Release。[Crystal 客户端项目](https://github.com/Suprcode/Crystal/blob/master/Client/Client.csproj) · [Crystal.Database](https://github.com/Suprcode/Crystal.Database) · [OpenMir2 中文 README](https://github.com/DwBeta/OpenMir2/blob/master/README.cn.md)
- `openmir2-retro` 是 .NET、MariaDB、网关和 Windows 客户端组合。`jootm2` 是 Java/Netty/SQLite 服务端示例。`haoxu-dev/mir2-mobile` 通过 Android 安装 `p2core.apk`，不是浏览器运行方式。[openmir2-retro README](https://github.com/suyinglei66/openmir2-retro/blob/505f613db8eddea88e66172d1a9212e8347231f0/README.md) · [jootm2 README](https://github.com/jootm2/jootm2/blob/217e1256fd9ef12588a7fb4424bd99564ded08f4/README.md) · [mir2-mobile Release](https://github.com/haoxu-dev/mir2-mobile/releases/tag/v1.76.20261130)

## 可直接运行或接近可直接运行的网页项目

### ytc9527/mir2-web-game

仓库把 Canvas、地图逻辑和像素图放进单个 `index.html`。README 和代码显示项目包含战士、法师、道士、比奇及古墓等内容，并加入坐骑、简化装备和传送，版本差异需要按功能逐项和目标 1.76 数据核对。代码仓库带 MIT 许可证，README 同时说明游戏美术由原权利方保有，因此 MIT 不能推导出图像、音频和数据包的再发布权。[README](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/README.md) · [许可证](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/LICENSE) · [固定入口源码](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/index.html)

本机此前用固定提交的 HTML 在断网 Chromium 中完成选法师、进入比奇、进入兽人古墓、击杀一只怪、自动存档、刷新和继续征程。恢复了职业、38 点经验、1 次击杀和 120 金币，测试期间没有额外网络请求、WebSocket 或页面错误。这是本项目目前唯一有完整本地浏览器验收记录的外部网页候选。[本站实测记录](legend-of-mir2.md#静态候选实测) · [本机验收所对应源码](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/index.html)

该提交的 HTML 本机大小为 14,661,519 字节，gzip 压缩测得约 10.78 MB，12 项图片的 Base64 数据约占原文件 96%。仓库页面没有在已保存记录中提供可核实的 GitHub Release 或独立在线 Demo，入口是源码中的静态 HTML。迁移到 Astro 可以先把文件放到静态目录，或拆出脚本和图片后改造路由、加载提示、返回按钮与 Pages 前缀。若要公开发布，必须重新确认美术、音效和数据包的授权范围。[固定提交](https://github.com/ytc9527/mir2-web-game/tree/fb80ae15e8b6f4cc072974792f842d255246c7e5) · [项目 README](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/README.md)

### fq393/mir2-web

这是 Cocos Creator 3.8.8、TypeScript 5.9.3 的网页实现。README 列出比奇地图、UI、角色创建、商店、装备和部分技能，经验和战斗结算接入 Crystal。部署文档把 Python 静态 Web 服务、Crystal/.NET 8 权威服务端和同进程 WebSocket 接入层分开，已保存记录中的回环端口是 `17600`、`17000` 和 `17080`，存档写入运行服务的本机文件。[项目 README](https://github.com/fq393/mir2-web) · [后端架构](https://github.com/fq393/mir2-web/blob/main/docs/backend-architecture.md)

README 的构建前提包括 macOS、Node 24+、Python 3.10+、Git、curl 和 Cocos CLI。已保存的 GitHub API 记录没有项目级 LICENSE，API 的 `license` 为空，资源说明也提醒转换产物不代表原作图像和音频的版权。当前没有可核实的公开 Release、Pages 地址或在线 Demo，不能把源码仓库当成下载即玩的网页包。[资源说明](https://github.com/fq393/mir2-web/blob/main/docs/asset-sources.md) · [仓库 API 元数据](https://api.github.com/repos/fq393/mir2-web)

该仓库的素材树包含 1,416 个 `client/assets/resources/` Git blob，已保存统计合计 176,541,192 字节。比奇 `0.map` 源文件为 12,740,008 字节，Crystal 补丁来源 `Tiles.Lib` 为 450,359,772 字节。文档记录出生区九个地图块依赖 13 张图集，解码估算约 174 MiB，尚未计入角色动画。这个项目迁移到 Pages 的主要成本是把 Cocos 构建产物放进静态发布、把 WebSocket 地址和跨域策略改成公网 TLS、把服务端从本机文件存档改成可备份的多玩家存储，并在手机上测量图集解码峰值。[地图与素材说明](https://github.com/fq393/mir2-web/blob/main/docs/asset-sources.md) · [素材树 API](https://api.github.com/repos/fq393/mir2-web/git/trees/7e5782118c78defb42d8ffb55ca3a3de199e90a6?recursive=1)

### c2kaka/mir2

README 的已保存核对记录把该项目描述为 OpenMir2 配套方案，使用 MySQL 和 WebSocket 网关，并记录比奇、洞穴、技能及存档验收。README 列出的网页入口是 `play.html`，前端使用 `npm run dev` 或 `npm run build`，服务端 Compose 包含 MySQL、OpenMir2 引擎和 .NET WebSocket 网关。README 声称已覆盖 570 张地图目录、121 张精选路线、三职业、法师魔法盾、技能特效、装备窗口、交易、组队、行会、任务和重连存档。这里的功能和覆盖范围来自仓库自述，当前回合没有重新下载运行。[固定版本 README](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/README.md) · [Compose 服务](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/compose.yaml)

如果沿用其服务端，Astro 页面只能承载静态客户端，OpenMir2、MySQL、网关、账号或访客身份和存档必须部署在 Pages 之外。最小移植方式是保留它的 Vite 前端和 WebSocket 协议，把前端构建产物放到独立子目录或 CDN，再用同源反向代理把 `/ws` 和 API 转到网关。若继续把前端放在 GitHub Pages，网关需要公网 TLS、Origin 校验、断线重连和持久化数据库。仓库中的地图、脚本和原作资源需要按目标版本重新整理。[项目 README](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/README.md) · [OpenMir2 中文说明](https://github.com/DwBeta/OpenMir2/blob/master/README.cn.md)

## 引擎和服务端项目

### Suprcode/Crystal

Crystal 的 `Client` 项目目标为 `net8.0-windows7.0`、x64、WinForms Windows 程序，引用 SlimDX、NAudio 和 WebView2。客户端网络代码通过 `TcpClient` 直连服务端。服务端游戏库目标为纯 `net8.0`，另有 WinForms 服务端主程序。它可以作为游戏规则、实体、协议和资源格式的参考，不能直接生成静态网页客户端。[客户端项目文件](https://github.com/Suprcode/Crystal/blob/master/Client/Client.csproj) · [客户端网络代码](https://github.com/Suprcode/Crystal/blob/master/Client/MirNetwork/Network.cs) · [服务端游戏库](https://github.com/Suprcode/Crystal/blob/master/Server/Server.Library.csproj) · [Windows 服务端项目](https://github.com/Suprcode/Crystal/blob/master/Server.MirForms/Server.csproj)

已保存的 GitHub Release 记录显示 `v2023.05.19.00` 发布于 2023-05-19，`Stable.Release.2023.05.19.00.zip` 为 21,658,719 字节，声明支持数据库版本 60–107。这个 ZIP 是引擎发布件，不代表完整地图、音效、图像和数据库已经齐备。Crystal.Database 单独提供社区数据库，README 要求先准备客户端和服务端再导入数据。[Release](https://github.com/Suprcode/Crystal/releases/tag/v2023.05.19.00) · [Release API](https://api.github.com/repos/Suprcode/Crystal/releases/latest) · [Crystal.Database](https://github.com/Suprcode/Crystal.Database)

许可按目录拆分。已保存的 LICENSE 记录为 `Client/` 和 `Shared/` 原始代码 MIT，`Server/`、`Server.MirForms/` 和 `Tests/` GPL-3.0-only，第三方依赖、历史贡献和游戏素材另有条件。若把 GPL 服务端逻辑编译成 WASM 或随网页发行，需要同时满足对应源码和许可证义务，且仍要解决浏览器网络和图形 API。[许可文件](https://github.com/Suprcode/Crystal/blob/master/LICENSE) · [第三方通知](https://github.com/Suprcode/Crystal/blob/master/THIRD-PARTY-NOTICES.md)

### Crystal 专项技术评估

按本次要求先只看技术可移植性。Crystal 的客户端项目目标是 `net8.0-windows7.0`、x64、WinForms，依赖 SlimDX、NAudio 和 WebView2。客户端网络层在 `Client/MirNetwork/Network.cs` 中使用 `TcpClient.BeginConnect`、`BeginReceive` 和 `BeginSend`，浏览器不能直接接入这条 TCP 协议。服务端游戏库是纯 `net8.0`，但现成服务端入口仍是 WinForms 程序。[客户端项目](https://github.com/Suprcode/Crystal/blob/master/Client/Client.csproj) · [客户端网络层](https://github.com/Suprcode/Crystal/blob/master/Client/MirNetwork/Network.cs) · [服务端游戏库](https://github.com/Suprcode/Crystal/blob/master/Server/Server.Library.csproj) · [服务端入口](https://github.com/Suprcode/Crystal/blob/master/Server.MirForms/Server.csproj)

Crystal 的可复用价值集中在游戏规则和数据格式。客户端源码包含 `MLibrary` 图库解码、`MapCode` 地图解析、角色和怪物动作、`SpellObject` 法术对象、粒子效果、音效库、背包、角色、技能、商店、仓库、行会和交易窗口。服务端包含地图、NPC、怪物、魔法、任务、装备、行会和数据库模型。用它做浏览器版本时，可以复用数据结构、帧序和服务器规则，渲染、输入、网络和存档仍需要网页实现。[客户端图形模块](https://github.com/Suprcode/Crystal/tree/master/Client/MirGraphics) · [客户端对象模块](https://github.com/Suprcode/Crystal/tree/master/Client/MirObjects) · [服务端对象模块](https://github.com/Suprcode/Crystal/tree/master/Server/MirObjects) · [服务端数据库模块](https://github.com/Suprcode/Crystal/tree/master/Server/MirDatabase)

Crystal.Database 不是浏览器资源包。它提供多套服务端数据库，README 的流程是先启动一次 `Server.exe` 生成配置，再把数据库目录替换进服务端。Crystal Release 的 21.66 MB 只代表引擎发行件，运行还需要数据库、地图、图像库、音频和客户端配置。[数据库 README](https://github.com/Suprcode/Crystal.Database/blob/main/README.md) · [数据库仓库](https://github.com/Suprcode/Crystal.Database) · [Crystal Release](https://github.com/Suprcode/Crystal/releases/tag/v2023.05.19.00)

移植到小站有三条技术路线。第一条是保留 Crystal 原生客户端，用 Windows 或兼容层运行，再通过远程画面交付，保真度最高但移动端和资源加载成本也最高。第二条是保留 Crystal 服务端，新增 WebSocket 网关和 Canvas/WebGL 客户端，完整迁移地图、动作、技能和 UI，工作量接近重做一个浏览器客户端。第三条是采用已有 `c2kaka/mir2` 网页客户端和网关，Crystal 只作为规则与资源格式参考，这条路线最接近可交付的网页形态，但 Crystal 的 TCP 协议不能直接替换 OpenMir2，需要单独做协议适配。[Emscripten 网络边界](https://emscripten.org/docs/porting/networking.html#emscripten-websockets-api) · [c2kaka 网页项目](https://github.com/c2kaka/mir2)

Crystal 适合作为高还原版本的服务端和数据研究基线，不适合作为当前 Astro + GitHub Pages 的直接游戏包。下一步若继续验证，应先在 Windows 环境固定 Crystal Release 和 Crystal.Database，跑通登录、建角、比奇移动、首战、魔法盾、装备窗口和存档，再评估是否使用现成网页客户端连接它。当前没有在本机重新下载或启动 Crystal，以上运行结论来自已保存的官方仓库源码、Release 和数据库 README 快照。

### DwBeta/OpenMir2

OpenMir2 的中文 README 列出登录、角色、数据库、游戏服务和网关等 C# 组件，并要求另用 Delphi XE 10.4 以上编译所列独立客户端，还要准备基础服务端数据。已保存记录中 GitHub 的 `releases/latest` 返回 404，没有可核实的 WebGL、WebAssembly 或浏览器 Release。[中文 README](https://github.com/DwBeta/OpenMir2/blob/master/README.cn.md) · [Release 列表](https://github.com/DwBeta/OpenMir2/releases)

仓库根目录有 MIT 文件，但 README 同时说明代码由网络流传的 Delphi 源码翻译并用于研究。MIT 文件只覆盖仓库中相应代码，不能单独证明上游源码、客户端数据、地图、图像和音频可以公开发行。迁移到 Pages 仍需另做浏览器客户端，并把服务端、网关、数据库和数据备份放到外部主机。[MIT 文件](https://github.com/DwBeta/OpenMir2/blob/master/LICENSE) · [中文 README](https://github.com/DwBeta/OpenMir2/blob/master/README.cn.md)

### suyinglei66/openmir2-retro

该仓库的已保存 README 记录为 Windows 本机方案，运行依赖 .NET、MariaDB 和网关，目标是配套原生客户端而不是浏览器。当前没有已核实的 WebGL、WebAssembly 或静态网页产物。若用来做小站对照，需要先在桌面环境复现登录、地图、战斗和读档，再另行移植客户端。[项目 README](https://github.com/suyinglei66/openmir2-retro/blob/505f613db8eddea88e66172d1a9212e8347231f0/README.md)

### jootm2/jootm2

该 Java 项目在 README 中展示 Netty 连接 SQLite 并保存账号和角色，可作为 1.80 风格存档服务的架构对照。它不是已核实的 Legend of Mir 2 浏览器客户端，也没有可直接放入 Astro 的网页构建产物。将其作为跨设备存档后端仍需另写身份、版本冲突、备份和 HTTPS API。[README 固定版本](https://github.com/jootm2/jootm2/blob/217e1256fd9ef12588a7fb4424bd99564ded08f4/README.md)

### haoxu-dev/mir2-mobile

这是 Unity/团结引擎 Android 客户端加内嵌服务端。README 自述已跑通选角、打怪、经验、升级和三个技能，GitHub Release `v1.76.20261130` 提供带素材的 `p2core.apk`，已保存的 Release 元数据显示大小为 837,705,357 字节。README 说明 MIT 覆盖仓库代码，原始素材和预编译核心程序集需另取。APK 没有在本机实机验证，也不能直接作为 GitHub Pages 网页包。[项目 README](https://github.com/haoxu-dev/mir2-mobile) · [APK Release](https://github.com/haoxu-dev/mir2-mobile/releases/tag/v1.76.20261130) · [Release API](https://api.github.com/repos/haoxu-dev/mir2-mobile/releases/latest)

## 官方云游戏入口

盛趣 2021 年 9 月的 199 区公告给出过《热血传奇加强版》三端互通云游戏入口。该入口要求盛趣通行证并进入官方在线区服，属于官方托管服务，不能下载成独立静态网页，也不能作为本站的无账号单机候选。[官方公告](https://mir2.sdo.com/web7/newsdetail.html?id=16871) · [官方公告数据接口](https://mir2.sdo.com/handler/GetNewsDetail.asp?id=16871)

## WebGL、Cocos 和 WebAssembly 判断

在已核对的一手项目中，只有 `fq393/mir2-web` 明确是 Cocos Creator 网页客户端，只有 `ytc9527/mir2-web-game` 明确提供单个可在浏览器打开的 Canvas HTML。Crystal、OpenMir2 和 `openmir2-retro` 是原生客户端或服务端项目，`haoxu-dev/mir2-mobile` 是 Android APK。没有找到已核实的 Mir2 专用 WebAssembly Release 或可脱离后端的 WebGL 构建物。[fq393 Cocos 项目](https://github.com/fq393/mir2-web) · [ytc9527 静态入口](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/index.html) · [Crystal 客户端项目](https://github.com/Suprcode/Crystal/blob/master/Client/Client.csproj) · [OpenMir2 README](https://github.com/DwBeta/OpenMir2/blob/master/README.cn.md)

浏览器不能直接让 WebAssembly 连接旧客户端使用的任意 TCP 套接字。若把 Crystal 或 OpenMir2 的规则编译成 WASM，网络层仍需 WebSocket 或 HTTP 网关，渲染、输入、文件存档和多线程边界也要重新适配。[Emscripten 网络文档](https://emscripten.org/docs/porting/networking.html#emscripten-websockets-api)

## 迁移到本项目的成本

### 低成本路线

以 `ytc9527/mir2-web-game` 为起点，把固定 HTML 作为静态资源或拆成 Astro 页面引用的脚本和图片。需要处理 `/funny-coll/mir2/` 子路径、站内返回和全屏外壳、加载错误、触屏按钮、存档导入导出和离线重开缓存。代码 MIT 只解决代码许可，素材仍必须换成已确认可发布的资源或取得单独授权。[现有 Astro Pages 配置](../astro.config.mjs) · [固定 HTML](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/index.html) · [项目许可证](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/LICENSE)

### 中高成本路线

以 `fq393/mir2-web` 或 `c2kaka/mir2` 为起点，Pages 只发布 Cocos 或其他前端构建物，Crystal/OpenMir2、WebSocket 网关、数据库、账号和存档需要外部常驻服务。上线前要补公网 TLS、CORS、连接断线重试、访客隔离、存档备份、版本迁移、资源 CDN 和手机峰值内存测试。GitHub Pages 工作流本身只上传 `dist/` 静态文件，不能运行 .NET、C#、MySQL、MariaDB 或 WebSocket 服务。[项目后端架构](https://github.com/fq393/mir2-web/blob/main/docs/backend-architecture.md) · [c2kaka README](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/README.md) · [本站 Pages 工作流](../.github/workflows/pages.yml)

### 很高成本路线

以 Crystal 或 OpenMir2 的原生客户端为基础，需要重做浏览器渲染、输入、资源加载、网络协议、存档和移动端适配，再把服务端部署到 Pages 之外。Windows 客户端项目的 WinForms、SlimDX、NAudio、WebView2、Delphi 或本机文件假设都不能直接搬进静态页面。[Crystal 客户端项目](https://github.com/Suprcode/Crystal/blob/master/Client/Client.csproj) · [Crystal 网络代码](https://github.com/Suprcode/Crystal/blob/master/Client/MirNetwork/Network.cs) · [OpenMir2 README](https://github.com/DwBeta/OpenMir2/blob/master/README.cn.md)

## 对当前小站的决定

当前生产版本继续使用 `ytc9527/mir2-web-game`，因为它已有固定 HTML 和本机断网续玩记录。新发现的 `c2kaka/mir2` 是最值得优先取得源码并启动 P0 的候选，验证重点是前端是否能独立构建、Compose 是否能在 Linux 主机启动、WebSocket 是否能通过公网反代，以及 README 所列技能和地图是否实际可玩。`fq393/mir2-web` 继续作为 Cocos 动作和素材拆分的备选，`jootm2` 作为单端口 SQLite 方案的对照。[现有传奇试玩评估](legend-of-mir2.md) · [当前网页入口](../src/pages/mir2/index.astro)

## c2kaka/mir2 本机试跑

2026-12-16 在隔离临时目录取得固定提交 `8687d2c817bc38d8c4f309e1861af9352ed28aaf`，初始化 `vendor/mirserver-data` 子模块，运行 `python3 scripts/prepare-runtime.py --refresh-p0`，构建 OpenMir2 服务端和 .NET 10 WebSocket 网关，`npm ci`、`npm run build` 和 `npm run test:web` 均通过。前端回归共通过 32 项，覆盖背包、装备、技能栏、红蓝血球 HUD、窗口拖动、寻路、尸体采集、任务和行会窗口的逻辑契约。[固定提交](https://github.com/c2kaka/mir2/tree/8687d2c817bc38d8c4f309e1861af9352ed28aaf) · [前端回归脚本](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/tests/frontend_regression.mjs)

Docker Compose 首次启动时 MySQL 初始化尚未结束，OpenMir2 提前启动并退出。数据库完成初始化后重启 `engine`，`scripts/wait-ready.py` 报告选角和游戏后端已连接，网关保持运行。Vite 页面可以打开 `play.html`，页面结构已经包含 800×600 经典画面、比奇小地图、红血球、蓝血球、经验条、物品快捷栏、技能栏、背包、角色、任务、交易和行会窗口。[运行说明](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/docs/delivery.md)

实际浏览器试玩停在登录素材加载阶段。页面报告缺少经典 HUD 和登录素材，前端出现一条把 Vite HTML 回退页当 JSON 解析的错误。`scripts/import-map-assets.py` 已导出 570 张地图分块，但第一份 `Objects.Lib` 从 `mirfiles.com` 下载返回 403，角色、地图图层和国服 UI 因此没有进入页面。当前本机保存了失败截图和回归报告，服务端、网页壳和资源导入流程已经验证，完整画面、建角、战斗和装备还需要可访问的兼容图库。[资源清单](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/content/classic-176/asset-sources.json)

## 2026-12-17 资源替代包实跑复测

上一段结论只完成了构建和服务端启动，未达到“玩家可以进入并游玩”的验收标准。此次在隔离临时目录重新复测固定提交 `8687d2c817bc38d8c4f309e1861af9352ed28aaf`，使用 `suyinglei66/openmir2-retro` 发布的 `retro-resources-v0.1.0.zip` 作为兼容资源包。ZIP 大小为 179,142,714 字节，SHA-256 为 `28339eb0a4fd598615d23f22dd1fce5f79af750c914b510bf52a6189bbfa73b4`，解出 17,947 个文件并导入浏览器资源目录。[替代包发布页](https://github.com/suyinglei66/openmir2-retro/releases/tag/v0.1.0)

实际验证结果如下。

- Docker 中的 MySQL、OpenMir2 和 .NET WebSocket 网关可以启动，`scripts/wait-ready.py` 报告选角和游戏后端连接成功。
- `npm run build` 通过，仓库自带 `npm run test:web` 的 32 项前端回归通过。
- Chromium 通过注册、建法师、选角、进入比奇、红蓝生命与魔法值、背包图标和服务器确认移动。候选页面地址为 `http://127.0.0.1:5173/play.html`，服务端地址为本机临时 Docker 网关 `127.0.0.1:18800`。
- 浏览器首战回归通过 16 项检查，真实击杀鸡并收到 5 点权威经验。P0 临时地图固定出生点后，鸡和鹿可以正常下发，NPC 对话和技能导师可以交互。
- 通过 WebSocket 技能探针确认法师的火球术、大火球、雷电术、抗拒火环和魔法盾均被服务端接受，并返回 `spellResult`、`magicEffect` 和资源变化。魔法盾另返回 `characterStatus`，探针记录到的状态值为 `2147483648`，与探针写死的 `1048576` 期望值不一致，需要继续核对状态位映射。
- 与技能导师交互后，浏览器技能页显示五项法师技能和施法按钮。替代资源包没有 `MagIcon` 技能图标库，因此技能文字和施法逻辑存在，技能图标为空。

仍然缺少的内容是完整 Crystal 图库。替代包中有角色、怪物、地图、物品和部分界面帧，但 `Prguse` 只有 239 个有效帧，`Prguse2` 只有 33 个有效帧，`Title` 只有 145 个有效帧，国服 UI 也不覆盖所有原始帧。登录和建角流程中缺失的职业按钮帧会造成控件命中区域异常，临时验证副本增加了最近帧回退和固定按钮命中尺寸。该回退只存在于 `/private/tmp/funny-mir2-c2kaka-run`，没有复制到本站源码。替代包还没有 `MagIcon`，所以当前试玩可以进入世界和战斗，但距离完整 1:1 UI 仍缺技能图标、部分登录/窗口按钮、完整 HUD 帧和部分小地图帧。

完整资源仍需取得原始 `MagIcon.Lib`、`Prguse.wil/wix`、`Prguse2.wil/wix`、`Title.wil/wix` 以及配套的 `NewopUI`、`ui1`、`ui3`、`stateitem`、`Items`、`DnItems` 和效果图库。此前从 `mirfiles.com` 获取首个 `Objects.Lib` 时返回 HTTP 403，不能把当前替代包当作完整资源发行包。

最新判断是 `c2kaka/mir2` 的技术链路确实可玩，缺口集中在资源包完整度和候选包与运行时的帧编号兼容。它适合继续作为高还原在线候选独立部署，暂时不应直接覆盖本站现有轻量版入口，也不应在没有补齐图标和完整 UI 帧前宣称 1:1 还原。
