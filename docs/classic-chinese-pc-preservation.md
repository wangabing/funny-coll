# 国产经典 PC 单机保存与再造评估

核查日期为 2026-12-12。以约 1990 年代至 2000 年代中期中国大陆与台湾团队开发的 PC 单机为主要样本，同时追踪海外授权版。以《秦殇》为起点，抽查了 DOS 角色扮演、早期 Windows 角色扮演与即时战略。依据是开发商、发行平台、档案维护方和开源项目公开的条目、条款及源码，报告中的规模数字按来源日期标注。

**已有可用成果。** 中文游戏资料库可以查版本和发行史，Redump 能校验原盘，正式商店仍提供部分原版和多版本合集，社区已经把个别作品的引擎移植到浏览器。**初代《仙剑奇侠传》最适合先做站内原版验证。** 它同时有正式的 DOS 与 98 柔情篇发行，以及已成功初始化的 SDLPAL 浏览器引擎。《金庸群侠传》有现成的 WebAssembly 构建路线。《秦殇》有原盘记录与正式发行，网页首关和分发范围仍待确认。

## 保存、整理与玩家访问

| 项目 | 已核实的内容 | 评估 |
| --- | --- | --- |
| 中文 DOS 遊戲資料庫（cdosgame） | 维护方在 README 记录 2026 年 7 月底已有 2,558 篇考据、总索引 3,941 个已知或候选条目、2,476 张图。覆盖 DOS 及邻近早期平台，以台湾发行和代理版本为主。每条有稳定 ID，记录异名、中文化程度、发行确定性和来源，也收集封面、广告与说明书图片。索引可定位《秦殤》《劍俠情緣》《抗日：地雷戰》。GitHub API 显示最近推送为 2026-12-10。 | 优先用于查中文别名、版本和发行线索。大陆首发另查开发商或当年出版档案。项目有开放 PR，未查得全库文字与扫描图的统一转载许可，引用原始出处更合适。[项目说明](https://github.com/tzengyuxio/cdosgame) · [编目凡例](https://cdosgame.simagame.me/about/conventions) · [版本索引](https://github.com/tzengyuxio/cdosgame/blob/main/derived/catalog-index.tsv) |
| 青衫之友 | 个人收藏目录记录实物、版本差异、安装经验与实机图。《秦殇》条目记有 2002 年第三波代理的《復秦記：扶蘇之怒五行之謎》v1.12、2005 年《秦殤》再版 v1.16b。cdosgame 的 `cdg-1443` 记录台湾繁中 Windows 2CD，引用收藏者编号 SCD2171。站中还有《复活》和《血战上海滩》等早期 Windows 游戏的记录。 | 海外数据库对中文介质的覆盖不足时，可先用收藏目录定位版本，再核对对应盘面、说明书及校验值。收藏编号与运行经验按来源引用。[青衫之友总表](https://chiuinan.github.io/game/game/list-1.htm) · [繁中《秦殇》](https://chiuinan.github.io/game/game/intro/ch/c12/poq.htm) · [cdosgame 条目](https://github.com/tzengyuxio/cdosgame/blob/main/content/games/cdg-1443.md) |
| Redump | 《秦殇》按英文名查到 9 张光盘，包括美国英文原版 1.02 三碟、波兰发行的英文版两碟、日本 v1.20 原发行与 Sourcenext 再版各两碟。美国三碟为绿色，按站点图例表示由两次或更多原盘提取验证。中文名及转写查询未命中。《秦殇》美版盘条目记录轨道和 CRC-32、MD5、SHA-1。 | 拿到光盘后可核对准确版本和字节完整性，盘号适合做证据引用。检索结果的覆盖取决于社区提交和异名索引。[《秦殇》光盘搜索](http://redump.org/discs/quicksearch/prince-of-qin/) · [美版第 1 碟](http://redump.org/disc/94963/) |
| 中国音数协游戏博物馆 | 上海徐汇与中国音数协合作设立，2024 年 9 月开放。上海市政府网站的 2025 年 8 月报道记录馆藏逾 18,000 件，常设展约 1,000 件，包含游戏设备与互动展品。 | 是实物保存和公开展出的机构案例。该报道未提供《秦殇》等单件藏品的可检索记录或网页交付方式。[上海市政府网报道](https://english.shanghai.gov.cn/en-Latest-WhatsNew/20250805/df9bc53e637b4004ac8d0053f7d52f04.html) |
| 中文 DOS 游戏合集 / DOS.LOL | 原仓库 README 自报 1,898 款，提供网站源码链接，正文明确承认版权问题。本轮访问 DOS.LOL 的《仙剑奇侠传》《金庸群侠传》具体游戏页均获 HTTP 200，页面有启动入口及 js-dos 资源配置。 | 可参考触控、加载和浏览器存档的实现。现成页面是研究线索，不能据此确认其二进制或素材可用于小站公开分发。本轮检查到页面与配置，未启动其载荷。[合集说明](https://github.com/rwv/chinese-dos-games) · [网站源码](https://github.com/rwv/chinese-dos-games-web) · [《仙剑》页面](https://dos.lol/games/%E4%BB%99%E5%89%91%E5%A5%87%E4%BE%A0%E4%BC%A0/) · [《金庸》页面](https://dos.lol/games/%E9%87%91%E5%BA%B8%E7%BE%A4%E4%BE%A0%E4%BC%A0/) |

同一作品可以用资料库 ID 对照中文异名，用 Redump 盘号核对某次发行，再通过发行商或商店确认今天能取得的具体版本。原版光盘和后来的商店安装版需要各自记录版本及校验值。《仙剑》系列在 Redump 有简体、繁体和《新仙剑》多碟记录，可与官方版本描述和社区编目交叉核查。[《仙剑》光盘检索](http://redump.org/discs/quicksearch/xian-jian-qi-xia-zhuan/) · [《秦殇》版本案例](prince-of-qin.md)

Internet Archive 的《中文 DOS 游戏图鉴》可从 cdosgame 的来源说明追溯，本次直连该档案的页面和接口超时，文件与授权留待核实。美国 Video Game History Foundation 数字图书馆提供远程查阅刊物及生产资料，本文未核实其中文单机藏品。[图鉴档案](https://archive.org/details/cndosgames) · [cdosgame 来源说明](https://github.com/tzengyuxio/cdosgame/blob/main/sources.md) · [VGHF 开放说明](https://gamehistory.org/vghf-library-launch/)

## 正式再发行和合集

| 代表项目 | 核实结果和价值 |
| --- | --- |
| 仙剑奇侠传经典系列 | Steam 初代商品明确含 DOS 和 98 柔情篇，启动前选版本，二者存档不能共用。经典系列合集还列《仙剑二》《仙剑三》《仙剑三外传·问情篇》及对应音乐。适合建立同作多版本记录，初代可按 SDLPAL 上游的建议从正式商品取得原作数据做验证。[初代商品](https://store.st.dl.eccdnx.com/app/1546570/?l=schinese) · [经典合集](https://store.st.dl.eccdnx.com/bundle/20494/?l=schinese) · [SDLPAL](https://github.com/sdlpal/sdlpal) |
| 轩辕剑叁 | 《云和山的彼端》在售 PC 商品有独立列出的 1999 年 DVD 版 DLC，领取和游玩需要本体。经典传承包另收《云之遥》《穹之扉》。Nintendo 商店有《云和山的彼端》的 Switch 发行，可作为官方跨平台移植案例。核对老版时应指明 1999 DVD 版或当前本体。[PC 本体](https://store.st.dl.eccdnx.com/app/1638230/?l=schinese) · [DVD 版 DLC](https://store.st.dl.eccdnx.com/app/2543420/?l=schinese) · [经典传承包](https://store.st.dl.eccdnx.com/bundle/36565/?l=schinese) · [Switch 发行](https://www.nintendo.com/us/store/products/xuan-yuan-sword-mists-beyond-the-mountains-switch/) |
| 刀剑封魔录、幻想三国志 | 《刀剑封魔录》商品页标为原版移植，并标注暂不支持 Windows 11。Steam 组合包含本传与《上古传说》。《幻想三国志》另有历代合辑，收录初代至四代与多部外传。正式再发行保留了取得作品的渠道，现代系统兼容性仍需按具体版本检查。[《刀剑封魔录》](https://store.st.dl.eccdnx.com/app/1792820/?l=schinese) · [组合包](https://store.st.dl.eccdnx.com/bundle/64221/?l=schinese) · [《幻想三国志》历代合辑](https://store.st.dl.eccdnx.com/bundle/24329/?l=schinese) |
| 秦殇、复活与傲世三国系列 | 《秦殇》有 Steam 中英发行和 GOG 英文离线版。GOG 另列《复活——秦殇前传》（Seal of Evil）。ZOOM Platform 列有目标软件的即时战略 Dragon Throne: Battle of Red Cliffs，可追查《傲世三国之三分天下》的海外发行。GOG 另设 Preservation Program 为入选 PC 游戏维护现代系统兼容，作品是否入选需逐个核实。[《秦殇》发行核查](prince-of-qin.md) · [GOG 前传](https://www.gog.com/en/game/seal_of_evil?countryCode=US) · [ZOOM 游戏页](https://www.zoom-platform.com/product/dragon-throne-battle-of-red-cliffs) · [GOG Preservation Program](https://www.gog.com/en/gog-preservation-program) |

商品页和许可证适合确定可用于本机验证的版本。公开提供自动装载，需要具体到游戏素材、网页分发方式及授权地区。Steam 和 GOG 的个人许可与开发商另授的公开发行范围应分别记录。[Steam 订户协议](https://store.st.dl.eccdnx.com/subscriber_agreement/?l=english) · [GOG 用户协议](https://support.gog.com/api/v2/help_center/en-us/articles/212632089.json)

## 引擎重实现和社区再造

| 项目 | 项目实际交付及成熟度 | 站内使用判断 |
| --- | --- | --- |
| SDLPAL / 初代《仙剑》 | GPL-3.0 引擎，发布桌面、移动和 Emscripten 包。网页入口要求提供原作资源 ZIP，提供文件选择、浏览器本地存储与导出存档。公开构建经过本轮播放器实测。 | **优先验证**。现成 WebAssembly 可省去 Windows 运行环境。用正式版本做首战、存档和手机触控测试。引擎许可可按 GPL 履行，原作 ZIP 与实机封面需确认各自的使用范围。[代码和许可](https://github.com/sdlpal/sdlpal) · [Web 演示](https://sdlpal.github.io/demo/sdlpal.html) · [实测所用发行](https://github.com/sdlpal/sdlpal/releases/tag/v3.0.2025.0616) |
| kys-cpp / 《金庸群侠传》 | 当前源码提供 Emscripten 构建，按需分包、下载进度与 IndexedDB 存档，需要配置对应数据目录。项目在 BSD-3-Clause 基础上另列金庸题材非牟利限制。公开标签 0.4 是 SDL2 旧版，当前 Web 构建应按源码说明验证。 | **第二候选**。构建、分包和存档机制贴近本站要求。原作、素材、剧本与附加条款均有独立核查项。可先用许可清晰的测试数据验证播放器。[构建与附加条款](https://github.com/scarsty/kys-cpp) · [发布记录](https://github.com/scarsty/kys-cpp/releases) |
| jynew / 《金庸群侠传》3D 重制 | Unity 重制及 MOD 框架，有可玩的 3D 样例和桌面、移动下载指引。README 对通用代码、社区素材和外部资产列出不同条款，并声明项目中有未授权素材。 | 适合参考场景改编和 MOD 工作流。直接使用其包体或将素材用于其他产品需逐项核实来源与条款。本轮未验证 Web 构建与手机性能。[项目说明](https://github.com/jynew/jynew) · [社区素材条款](https://github.com/jynew/jynew/tree/main/COMMUNITY_LICENSE_FOR_JYX2) |
| OpenPAL3 / 《仙剑奇侠传三》 | 官方仓库 README 标明早期开发，仍有未实现功能。v0.4 alpha 提供 Linux、macOS 与 Windows 构建，需要单独持有原作游戏数据。 | **跟踪项目**。有助于了解 3D 时代资产和跨平台实现，成熟度与网页入口需继续验证。[项目说明](https://github.com/dontpanic92/OpenPAL3) · [v0.4 alpha](https://github.com/dontpanic92/OpenPAL3/releases/tag/v0.4-alpha) |
| 《秦殇》格式研究 / OpenSourceQin | 社区整理了 Lib 归档、精灵、地形及对白格式，有 MIT 阅读工具，需要原作数据。OpenSourceQin 自述处于早期规划，目标是致敬向 MMORPG。原开发商年表记有 2018 年重制版立项。 | 格式文档可用于分析原作数据，官方重制进度仍需进一步查证。原版浏览器实验优先走 Boxedwine，首关与存档待测。[格式研究](https://github.com/vs-sr-dev/pc-princeofqin-doc) · [OpenSourceQin](https://github.com/liyuanqiu/osqin) · [目标软件年表](https://www.object.com.cn/incident.html) · [网页运行评估](prince-of-qin.md) |

**SDLPAL 实测。** 下载上游发布的 `sdlpal-emscripten.zip`（2,958,395 字节），SHA-256 与 GitHub 发布 API 所列一致。本机通过 HTTP 提供原包内容，Chromium 151.0.7922.34 取得 WASM HTTP 200，完成引擎与本地文件系统初始化，显示 ZIP 文件选择入口。空数据点击启动得到明确的缺少游戏数据提示，无未捕获的页面异常。原作未导入，首战、音频、存档读回和移动端仍待实测。[发布资产](https://api.github.com/repos/sdlpal/sdlpal/releases/assets/264188634)

## 对有趣小站的选择

1. **先做初代《仙剑》的本机验证。** 使用正式版资源，分别记录 DOS 与 98 柔情篇的启动结果。以标题、新游戏、可控制角色、首场战斗、刷新后读档为验收，补测触控、音频和首访传输量。持有原作的用户可在浏览器本机选择数据文件。若要省去手动选择，则为所需原作素材单独核对网页公开提供的范围。[SDLPAL](https://github.com/sdlpal/sdlpal) · [小站接入模板](game-integration.md)
2. **用《金庸群侠传》检验第二条路线。** 先验证 kys-cpp 的按需资源与存档机制，再决定是否开展原作版本及权利核查。需要覆盖功能时可用许可清晰的测试数据，减少对原作包体的依赖。[kys-cpp WebAssembly](https://github.com/scarsty/kys-cpp#webassembly)
3. **保留《秦殇》为 Windows 原作验证。** 正式来源明确，Direct3D、中文界面和包体仍需专项验证。先离线跑通首战与存档，再决定是否有适合本网站的已授权试玩版。[《秦殇》评估](prince-of-qin.md)
4. **以版本为单位维护研究台账。** 先记录作品名和异名、发行地区、年份与构建版本、可信出处或档案 ID、校验值、授权和浏览器验证结果。保持正式首页的站内试玩定位，原盘档案、商店和外部演示作为选题与查证来源。[项目任务](tasks.md#13-精选游戏候选)

本轮以可查证的代表性项目抽样。正式发行和网页目录核实至公开页面与元数据，播放器实测覆盖 SDLPAL 的引擎启动和缺数据反馈。cdosgame 的线上编目凡例本次返回 HTTP 403，编目范围与规则已由其公开仓库复核。购买可用性、原作完整游玩和本站公开发行范围仍按版本核查。[cdosgame 收录范围](https://github.com/tzengyuxio/cdosgame/blob/main/scope.md)
