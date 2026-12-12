# 《秦殇》原版资源与网页接入评估

核查日期为 2026-12-12。本文的目标是让访客从有趣小站打开游戏页后自动进入 2002 年的 Windows 单机原版。

**当前无法用现有播放器实现公开即玩。** 已找到正式 Windows 发行和中文试玩档案。Boxedwine 的开发源码提供了验证原作的技术路线，仍需用实际游戏验证首关，并确认可公开提供的版本和分发范围。

## 发行和试玩资源

| 资源 | 核实结果 |
| --- | --- |
| 《秦殇》本传 | 目标软件年表记载中文版于 2002 年 7 月上市、英文版于同年 8 月在北美发行，并列出代理发行商 Strategy First。年表另列《复活-秦殇前传》《天骄－秦殇世界》及 2018 年的重制版立项。开发商 PC 游戏目录把本传和前传列为两个作品。[目标软件大事年表](https://www.object.com.cn/incident.html) · [开发商 PC 游戏目录](https://en.object.com.cn/pcgame.html) |
| Steam | 两个 Windows 商品条目均从商店镜像核实了详情。App 970500 由目标在线发行，支持简体中文、窗口化和 1080p。App 1717410 由 Strategy First 发行，支持英语和俄语，要求 DirectX 9。两者均列出 2 GB 可用磁盘空间，实际下载量待测。全球商店详情直连超时，蒸汽平台的 970500 页面提示当前地区不可用。[中文商店](https://store.steampowered.com/app/970500/) · [中文详情镜像](https://store.st.dl.eccdnx.com/app/970500/?l=schinese) · [英文商店](https://store.steampowered.com/app/1717410/) · [英文详情镜像](https://store.st.dl.eccdnx.com/app/1717410/?l=english) |
| GOG 英文版 | 美区查询下读到真实商品详情，产品 API 返回英文，目录 API 确认开发商 Object Software、发行商 Strategy First 和 Windows 平台。商品页提供免 DRM 的离线安装方式，列出 Windows 7/8/10、支持 DirectX 7 的显卡和 DirectX 9。普通商品链接在本次访问时跳转到 GOG 目录，购买可用性需看所在地区。[商品页](https://www.gog.com/en/game/prince_of_qin?countryCode=US) · [产品 API](https://api.gog.com/products/1273860392?expand=description) · [目录 API](https://catalog.gog.com/v1/catalog?limit=24&query=Prince%20of%20Qin) |
| 2002 年中文试玩 | 游民星空档案标注 231 MB，保留目标软件署名的说明，要求 DirectX 8.0，试玩角色上限 15 级，显示模式要求 RGB565。页面可访问，下载区显示已关闭。[中文试玩档案](https://down.gamersky.com/pc/200208/50.shtml) |
| 网页试玩和重实现 | 已查开发商目录、中文及英文关键词、Play CLASSIC games、Boxedwine 游戏搜索和 GitHub，未找到可直接玩的本传网页版。社区有 MIT 许可的资源格式阅读工具，需提供自己安装的原作。OpenSourceQin 的 README 将其列为早期规划中的致敬项目，许可待定。[网页游戏目录检索](https://playclassic.games/?s=Prince+of+Qin) · [Boxedwine 检索](https://www.boxedwine.org/?s=Prince+of+Qin) · [资源格式说明](https://github.com/vs-sr-dev/pc-princeofqin-doc) · [OpenSourceQin](https://github.com/liyuanqiu/osqin) |

Steam 订户协议第 2.A、2.G 节及 GOG 用户协议第 2.1、3.3、10.1、11.1(a) 节一般将所购版本用于个人游玩，并限制共享和分发。公开点击即玩需确认目标版本的网页发行许可，包括原作资源及用于推广的封面。若随游戏交付 Windows 镜像，还要核实系统分发范围。目标软件提供商务合作入口，可用来核对中文试玩版或正式版的网页发行条件。[Steam 订户协议](https://store.st.dl.eccdnx.com/subscriber_agreement/?l=english) · [GOG 协议 API](https://support.gog.com/api/v2/help_center/en-us/articles/212632089.json) · [目标软件商务合作](https://www.object.com.cn/business.html)

## 浏览器运行方案

本站用 Astro 静态输出和 GitHub Pages，JavaScript 在浏览器加载 JSNES 卡带或 FBNeo 街机文件。可以复用目录卡片、加载提示、重试和统计，Windows 运行环境需要独立播放器。[Astro 配置](../astro.config.mjs) · [Pages 工作流](../.github/workflows/pages.yml) · [接入模板](game-integration.md)

| 方案 | 判断 |
| --- | --- |
| Boxedwine WebAssembly | **优先验证。** Boxedwine 用 Wine 运行 32 位 Windows 应用。上游 26R2 开发源码明确增加 Web 构建的 Direct3D 支持，最高到 9.0c，与社区对 GOG 版 `Gfx3d.dll` 的 Direct3D 8 分析相符。核查时 GitHub Releases 最新公开包仍标为 26R1，验证应构建包含该功能的源码版本。游戏的 RGB565、视频、中文、音频和存档兼容性需实测。[26R2 源码说明](https://github.com/danoon2/Boxedwine/blob/23913b4d0e79a675be4fd455d1329984d91cdbed/README.md) · [公开发行包](https://github.com/danoon2/Boxedwine/releases) · [GOG 版引擎分析](https://github.com/vs-sr-dev/pc-princeofqin-doc/blob/main/docs/02-engine-architecture.md) |
| v86 装 Windows | 可在浏览器启动 Windows 98 等系统。上游列出的模拟显卡为 VGA/SVGA，Windows 9x 指南注明 VBE9x 驱动缺少 DirectX 和 DirectDraw 支持，另一驱动也有兼容问题。原作的图形需求使该路线优先级较低。[v86 说明](https://github.com/copy/v86) · [Windows 9x 指南](https://github.com/copy/v86/blob/master/docs/windows-9x.md) |
| Windows 服务端串流 | 客户端可从本站网页进入，运行原作、视频编码和存档在另设的服务端完成。需要有权用于该用途的游戏和系统，以及独立的会话算力和网络。现有 Pages 部署只提供静态网页和资源。 |
| 原创网页短篇 | 如果主要目标是移动端即玩，可以独立实现等距点地移动、五行相克和掉装，先做一个场景、一场战斗，用原创或明确授权的美术和音频。游玩的是新作品，定位可以是受《秦殇》启发的秦末题材 ARPG。[本站接入模板](game-integration.md) |

Boxedwine 提供单线程和多线程 Web 构建。多线程要求跨源隔离响应头，正式站首页本次 HTTP 200 响应未见这些头。可先在本机用单线程构建验证游戏；如需多线程或 AudioWorklet，再评估能配置对应响应头的播放器托管。[Boxedwine 构建说明](https://github.com/danoon2/Boxedwine/blob/master/docs/How-To-Build-Boxedwine.md)

原作的实际首屏传输量尚未测量。社区对 GOG 版安装目录的盘点约为 3 GiB，其中约 1.18 GiB 为附带的旧安装器。GitHub Pages 发布站点上限 1 GB，月带宽软限制 100 GB。若完整下载历史试玩档案标注的 231 MB，8 Mbps 下单下载约需 4 分钟。应按可玩首关测量实际资源量，再决定是否需要单独托管游戏文件。[安装目录盘点](https://github.com/vs-sr-dev/pc-princeofqin-doc/blob/main/docs/01-overview.md) · [Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [本站首局测量](performance-baseline.md)

## 首次验证与公开接入

1. 用合法取得的英语 GOG 离线版做本机对照，记录版本和文件摘要。若目标是中文，另需验证能取得的中文发行版或权利方提供的试玩包，尤其是字体、对白和文件编码。
2. 使用固定源码版本构建 Boxedwine 网页播放器。桌面 Chromium 从打开页面走到标题、新游戏、可控制扶苏、完成战斗和读档，记录首访下载量、可操作时间、画面、音频和帧率。任何需手动安装或切换到系统桌面的步骤都记录在案。
3. 获得明确的网页分发许可后，再按通过验证的版本设计公开入口。优先验证下载失败重试、刷新续玩、Android Chrome 和 iPhone Safari 的触控及内存占用。评估首关实际载荷后决定资源托管方式。

本轮核验了公开发行和档案页面、GOG 协议、模拟器源码说明与站点响应头。未取得可用于验证的游戏文件，原版启动、首关和手机表现均待实测。
