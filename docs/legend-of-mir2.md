# 《热血传奇》网页单机版可行性评估

2026-12-15。以《热血传奇》（Legend of Mir 2）的 1.76「重装在线」为怀旧基准。官方回顾记载了三职业六重装，也记录后续 1.76 秒卡一区增加了新手任务、主线引导和自动寻路，并调整地图开放和首领刷新。具体地图、动作、音效和数值需要锁定一套样本核对。[官方 1.76 版本回顾](https://actmir2.web.sdo.com/project/banben/mir2_176/index.html)

## 结论

**可以。按 1.76 重制成网页单机版，现有 Astro + GitHub Pages 能部署。** 保留角色进度需要持久化，首发用浏览器的 IndexedDB 就够了。玩家无需注册，页面在本机处理战斗与掉落。建议先做比奇开局到兽人古墓的试玩，核对原图、碰撞、走跑与出刀节奏，并补齐触屏和续玩。[静态候选源码](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/index.html) · [小站接入模板](game-integration.md)

原 Windows 客户端的路线还需要提供登录、角色持久化和游戏世界。小站的 Astro 构建输出静态文件，GitHub Pages 无法运行这些服务。浏览器中的 WebAssembly 也无法直接连接旧客户端所用的 TCP 套接字。要保留原 EXE，可以先对照本机客户端加服务端，再单独验证模拟器能否在同一个浏览器运行环境内负担整套系统。[小站构建配置](../astro.config.mjs) · [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Emscripten 网络文档](https://emscripten.org/docs/porting/networking.html#emscripten-websockets-api)

## 单机怎么玩，怪从哪里来

玩家从比奇出城，沿郊外路线打鸡、鹿和稻草人，拾取物品、回城卖货买药，再去兽人古墓争取第一件值得换上的装备。野外怪回补后，可以换一条路线继续练级。古墓首领在个人挑战中按条件出现，玩家可以自己决定何时去打。

| 环节 | 小站单机版的建议规则 |
| --- | --- |
| 地图生成 | 每张地图配置刷新区、怪种、数量上限和可通行格。首进地图生成初始怪群，避开安全区、入口及玩家脚下。怪物在区域内巡逻，发现玩家后追击，脱离后归位。 |
| 普通怪补刷 | 每只怪死亡后记下下次可复活的游戏时间。首轮可用 30–90 秒测试节奏，到期并且玩家离开刷新点附近才补一只。返回同一地图时沿用该区状态。 |
| 首领和掉落 | 洞穴深处安排一次能靠走位、用药和技能打赢的单人首领战。首次击杀给一项明确的成长奖励，稀有装备仍走随机掉落。后续可通过返回城内补给、再进洞发起重打，重打条件与奖励和普通怪分开配置。 |
| 退出与续玩 | 游戏时钟只随实际游玩推进，离线时暂停。按同一存档写入经验、背包、已结算掉落和待刷时间，刷新后保留剩余等待及奖励状态，避免重复结算已领取的奖励。 |

现成网页候选已在浏览器代码中配置西荒原、东荒原和北岭的怪种与数量。野外刷新点的补刷延时约 22–36 秒，玩家离刷新点超过 6 格才补刷。古墓和沃玛挑战在进入时生成首领和随从。以上是候选源码核对，原版国服的刷新间隔和小站试玩数值仍需分别校准。此前 Chromium 实走到古墓首杀与刷新续玩，普通怪补刷和首领奖励尚未实测。[候选的刷怪区与计时](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/index.html#L179-L313) · [候选的洞穴与掉落](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/index.html#L693-L780)

## 普通版与超级版

两种模式可以共用一份网页构建、地图和美术资源。玩家建档时选模式，浏览器按对应配置结算击杀经验、出装备概率及装备稀有度，并把模式记在 IndexedDB 存档里。

| 参数 | 普通版 | 超级版 |
| --- | --- | --- |
| 新建角色 | 1 级，已实现技能初始 1 级 | 40 级，已实现技能均达到 5 级 |
| 击杀经验 | 基础经验 ×1 | 基础经验 ×3 |
| 每次符合掉装条件的击杀，掉任意装备 | 20% | 40% |
| 同一次击杀，掉稀有装备 | 2% | 5% |

以一只掉落表含稀有装备的怪为例，普通版每次击杀可用 18% 常见装备、2% 稀有装备和 80% 无装备结算。超级版对应 35%、5% 和 60%。各怪种、地图和首领可使用不同掉落表，例如稀有装备留给古墓精英和首领。表中的数值是小站试玩的建议起点，需按首件可用装备、升级和到达古墓所需时间调校。

## 与网游的体验差异

| 体验 | 经典网游 | 小站单机版 |
| --- | --- | --- |
| 出刀、施法、走位 | 由区服执行战斗规则，职业间可互相配合。 | 可按 1.76 对照八方向移动、攻击间隔、仇恨、技能和音效。各职业都需具备独立补给和打首领的办法。 |
| 刷怪、抢首领 | 刷新由区服持续计算，玩家共享地图和怪物。组队、抢怪、包场和守刷新点都会改变一轮的收益。 | 每份存档拥有自己的怪群，玩家可暂停、改路线或独自挑战。怪群密度、首领血量和重打节奏需按单人调整。 |
| 掉落与养成 | 稀有装备的价值受区服产出、玩家交易和职业需求影响。 | 主要靠实物掉落、NPC 买卖和任务成长。副本掉落与药钱要能支撑单人循环，关键进度可由任务或首杀奖励提供。 |
| 社交和对抗 | 有组队语音或聊天、行会、PK 及沙巴克攻城。 | 适合体验打怪、爆装、探索和练级。共享交易、行会与城战需要独立的多人模式。 |

《传奇》适合小站做短时可续玩的刷装 ARPG。玩家进入后就能打一轮、卖货、换装备，十几分钟也能有进展。以团队、交易和攻城为主要吸引力的网游，做成单机后会丢掉更大一部分体验。对《传奇》首发，建议把预算放在有辨识度的走跑、出刀和爆装节奏，并验证玩家打完首领后是否还愿意换路线再刷一轮。[官方 1.76 版本回顾](https://actmir2.web.sdo.com/project/banben/mir2_176/index.html)

## 后端、SQLite 与现有部署

| 想要的体验 | 后端与存档 | SQLite 可行性 | 现有部署 |
| --- | --- | --- | --- |
| **单机，原设备刷新续玩** | 无服务端进程。游戏状态由浏览器维护，IndexedDB 保存角色、装备、任务和位置，可通过存档文件手动迁移。 | 可以把 SQLite 编译为 WASM，数据库文件写入浏览器 OPFS。首发一份角色存档用 IndexedDB 即可。 | **满足。** GitHub Pages 提供游戏代码和资源。 |
| **单机，账号跨设备自动续玩** | 游戏仍在浏览器运行，另设 HTTPS 存档 API 负责身份验证、存档读写和版本冲突提示。 | **可以。** 初期用一个 API 实例读写持久化磁盘上的 SQLite 文件，按账号隔离记录。 | **前端满足，API 和磁盘需另部署。** |
| **保留现成游戏服务端，世界里只有一个玩家** | 仍要运行角色和世界逻辑。网页客户端一般通过 WebSocket，原客户端按引擎协议连接。 | **可选用支持 SQLite 的引擎，或改造现有持久化层。** SQLite 只存数据，登录、战斗、地图和脚本仍由引擎执行。 | **前端满足，游戏进程、网关与存储需另部署。** |

小站发布工作流将 `dist/` 上传到 GitHub Pages，2026-12-15 正式首页的 HTTPS 响应由 GitHub 提供。即使把 `.sqlite` 文件随静态产物一起发，浏览器也只能下载该副本，无法通过 Pages 把角色进度写回线上文件。CDN 的用途同样是分发游戏资源。[发布工作流](../.github/workflows/pages.yml) · [GitHub Pages 托管说明](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

**浏览器 SQLite。** SQLite 官方 WASM 提供 `opfs-sahpool`，可在 Web Worker 内把数据库写入站点专属文件系统。该模式无需 COOP 和 COEP，小站正式首页目前也未下发这两项响应头。浏览器兼容性、同一存档多标签页的访问与重启读档需要实测。存档仍属于该浏览器与站点源，清除站点数据可能删除它，跨设备仍需导出导入或云端同步。[SQLite WASM 持久化文档](https://sqlite.org/wasm/doc/trunk/persistence.md#vfs-opfs-sahpool) · [浏览器存储与清理](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

**服务端 SQLite。** 如果只同步单机存档，一个可写本地持久盘的小型服务就能起步。提交存档用短事务并比对修订号，避免旧设备覆盖新进度。开启 WAL 后读写可并行，同一数据库仍一次只有一个写者，数据库文件和 WAL 由同一主机管理。用 SQLite 在线备份接口做可恢复的备份。Java 版 `jootm2` 已公开展示 Netty 连接 SQLite，能保存账号和角色。它是 1.80 风格的架构对照，`c2kaka/mir2` 与 `openmir2-retro` 当前依赖 MySQL 或 MariaDB，切换 SQLite 需要迁移查询与表结构并复验游戏流程。[SQLite 适用场景](https://sqlite.org/whentouse.html) · [WAL 约束](https://sqlite.org/wal.html) · [备份接口](https://sqlite.org/backup.html) · [Java/SQLite 示例](https://github.com/jootm2/jootm2/blob/217e1256fd9ef12588a7fb4424bd99564ded08f4/README.md)

本机用临时 SQLite 文件检查了跨进程读回已提交存档、回滚以及完整性检查，均通过。站点的存档 API、浏览器 SQLite WASM 和任何社区引擎的数据库迁移尚未实施或测试。

## 路线对比

| 路线 | 已有证据 | 适合小站的程度 |
| --- | --- | --- |
| **浏览器内运行的单机重制** | `ytc9527/mir2-web-game` 把 Canvas、地图和像素图打包在单个 14,661,519 字节的 HTML 中，使用 `localStorage` 自动存档。源码以 MIT 发布，附带美术明确由原权利方保有。它实现了三职业和古墓等内容，也加入了坐骑、简化装备和传送，需逐项核对与 1.76 的差异。[玩法与素材说明](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/README.md) · [许可证](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/LICENSE) | **高，推荐。** 可以借鉴玩法代码与资源组织，锁定小站要用的版本和素材，再调整开局、触屏和存档。 |
| **网页客户端加独立后端** | `fq393/mir2-web` 用 Cocos Creator 实现 1.76 浏览器客户端，连接 Crystal 的 .NET 8 服务端，角色数据保存到运行服务的主机。`c2kaka/mir2` 使用 OpenMir2、MySQL 和 WebSocket 网关，仓库记录了比奇、洞穴、技能及存档验收。`openmir2-retro` 可在 Windows 本机玩，运行需要 .NET、MariaDB 和网关。[Cocos 方案](https://github.com/fq393/mir2-web) · [OpenMir2 网页方案](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/README.md) · [本机方案](https://github.com/suyinglei66/openmir2-retro/blob/505f613db8eddea88e66172d1a9212e8347231f0/README.md) | **有条件。** 每人可独立游玩，需要常驻引擎、网关及各自的存档。放到小站需要额外部署服务、隔离玩家存档和备份。适合作为地图、动作和单人规则的对照。 |
| **原 Windows 客户端加本机服务端** | 官方客户端是 Windows 程序。社区 Crystal 提供可查看的客户端和服务端源码，OpenMir2 提供服务端。候选引擎各有自己的客户端与数据要求，尚未验证与选定 1.76 样本配对。小站对 Boxedwine 的实测到过《帝国时代》菜单，同时遇到了其他 Windows 游戏开局失败。[官方客户端](https://mir2.sdo.com/web7/download.html) · [Crystal](https://github.com/Suprcode/Crystal) · [OpenMir2](https://github.com/DwBeta/OpenMir2) · [Boxedwine 实测](windows-classic-rpg.md#单线程浏览器实测) | **低。** 适合搭一套原貌对照环境。若作为网页产品，需要额外验证窗口、图形、网络、服务进程、下载内存、移动端和持久化。 |

### 静态候选实测

本机 Chromium 在 1280×800 视口开启断网模拟，由测试脚本把固定版本的原 HTML 提供给首次导航和刷新，并拦截其余网络请求。用鼠标选法师进入比奇，通过候选的 `R` 快捷键进入兽人古墓，点怪完成首次击杀，等自动存档后刷新并点「继续征程」。恢复法师、38 点经验、1 次击杀和 120 金币，角色回到比奇出生点。源码的存档字段省略了当前位置。实测共两次页面导航，无额外网络请求、WebSocket 或页面错误。原版客户端兼容性、手机真机、正式 CDN 和离线重开缓存仍待原型验收。[实测版本源码](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/index.html)

## 资源大小与发布

| 样本或目标 | 体积 | 用来判断什么 |
| --- | --- | --- |
| 单文件网页候选 | 本机实测 HTML **14.66 MB**，用 gzip 6 压缩为 **10.78 MB**。内嵌 12 项图片的 Base64 数据共约 14.09 MB，占原文件约 96%。 | 小规模 2D 网页试玩有可参考的体积。gzip 是本机压缩测量，正式传输取决于实际发布产物和 HTTP 压缩。[实测版本](https://github.com/ytc9527/mir2-web-game/blob/fb80ae15e8b6f4cc072974792f842d255246c7e5/index.html) |
| Cocos 网页候选素材目录 | 开发仓库有 1,416 项素材文件，合计 **176.54 MB**。出生区周边 9 个地图块引用 13 张图集，图集解码约 **174 MiB**，尚未计入角色动画。 | 两项分别衡量开发素材和解码内存，可用于拟定图集拆分方案。实际首访和进程峰值待测。[素材树](https://api.github.com/repos/fq393/mir2-web/git/trees/7e5782118c78defb42d8ffb55ca3a3de199e90a6?recursive=1) · [资源记录](https://github.com/fq393/mir2-web/blob/main/docs/asset-sources.md) |
| 官方现行 Windows 发布件 | 下载器标注 **123.7M**，完整客户端 **26.29 GB**、含 15 个安装文件。 | 通用客户端支持多个版本，包含 1.76 秒卡版。实际 1.76 网页完整单机资源需选定地图、职业和内容后另行称量。[官网下载器](https://mir2.web.sdo.com/) · [完整客户端清单](https://mir2.sdo.com/web7/download.html) |
| 小站首段试玩 | 建议控制为首次可操作前下载 **10–25 MB**，待用选定素材和构建产物验证。 | 先加载比奇出生区和首战所需图集与音效，靠近古墓再加载。20 Mbps 下，仅下载 10–25 MB 约需 4–10 秒，另计连接、解码和初始化。 |

- 优先固定项目实际可使用的 1.76 `Data`、`Map`、`Wav` 样本。先导出比奇附近的地图、碰撞层、第一批角色和怪物动作、物品图标及战斗声音，以原画面对照帧序、偏移、方向、鼠标落点和中文界面。代码、地图与脚本、原作图像与音频分别留来源记录。按小站既定版权口径确认用于本次交付的具体资源。Crystal 当前许可注明客户端及 Shared 为 MIT、服务端为 GPL‑3.0-only，并单列第三方素材和历史贡献授权条件。OpenMir2 根目录附 MIT，但其自述引擎由流传的 Delphi 源码翻译，公开接入前须核实对应源码和数据的权利来源。`fq393/mir2-web` 可用于核对实现范围，本轮未找到该仓库给前端源码的公开许可。[国服素材校准记录](https://github.com/c2kaka/mir2/blob/8687d2c817bc38d8c4f309e1861af9352ed28aaf/README.md) · [Crystal 许可](https://github.com/Suprcode/Crystal/blob/master/LICENSE) · [OpenMir2 中文自述](https://github.com/DwBeta/OpenMir2/blob/master/README.cn.md) · [Cocos 项目仓库信息](https://api.github.com/repos/fq393/mir2-web)
- 按地图与用途拆分数据和图集可控制初始请求。切图后要在手机上实际测峰值内存、加载时间和转场。单文件超过 **50,000,000 字节**沿用站内 CDN 和本地选包规则，以版本和 SHA‑256 对齐资源。现有大 ZIP 加载会把归档完整读入内存。Pages 发布站点上限为 1 GB。[现有大包流程](game-integration.md#超过-50-mb-的游戏资源) · [归档加载实现](../src/game/cdn-archive.ts) · [Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## 建议首发范围

1. **先走一条 20–30 分钟的路线。** 比奇安全区建战士，和 NPC 交谈，以可见地图地标指引玩家出城打鸡或鹿，完成击杀、拾取或挖肉、卖货和买药，再去兽人古墓打一场小首领战。保留八方向走跑、点击攻击、红蓝药水、掉落、穿戴、升级和死亡回城。首轮把战士和两处场景做扎实，再扩法师的远程施法、道士的治疗与召唤。行会、跨玩家交易、PK 和沙巴克是独立的内容阶段。 [小站开局引导实践](game-integration.md#经典游戏接入与验收)
2. **让战斗规则和界面共用一份本地状态。** 建角、格子碰撞、怪物追击、战斗结算、掉落、商店和任务都由本地游戏逻辑执行。用 IndexedDB 原子保存角色、位置、任务、背包和装备，提供导出和导入。清除网站数据可能清除存档，浏览器持久化申请可降低自动清理风险。若要保证关闭网页后断网也能重开，另验收 Service Worker 对入口和已安装地图资源的缓存。 [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) · [浏览器存储与清理](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) · [Service Worker](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
3. **从合集入口验收。** 在 Chromium、iPhone Safari 和 Android Chrome 从新档完成首战、掉落入包、商店和古墓。回城补给后返回野外，验证普通怪补刷，并验证首领重打和首次奖励。刷新核对地图、位置、等级、装备、任务和剩余刷怪时间。触屏要能点地走、点怪打，常用技能、药品和背包有可见按钮。联网载入完成后断网再战斗和保存。分别记录首访下载量、重访、可操作时间和峰值内存。小站现有负载提示、返回、全屏和静音可作为页面外壳的对照。[小站真机验收](mobile-playtest.md) · [共用播放器](../src/components/PcGamePlayer.astro)

## 实现难度与工作量

| 实现范围 | 难度和估算 | 主要工作 |
| --- | --- | --- |
| 单职业技术原型 | **中等，3–5 个开发日。** | 固定样本，导出一片地图，调通格子碰撞、动作帧和第一种怪。实测触屏首战、掉落、刷新读档、资源量和内存。 |
| 比奇至兽人古墓公开试玩 | **中等偏高，原型通过后再用约 2–4 周。** | 完成商店、药品、装备、普通怪复活、首领、音效和存档导入导出。对照原味的动作节奏并完成触屏与小站双路径回归。 |
| 三职业长线单机版 | **高，按职业和地图分期估算。** | 增加技能差异、地图、首领、任务、成长和掉落平衡，维护旧存档兼容。试玩的数据能用于估后续扩张。 |
| 原 Windows 客户端接入 | **很高，需先验证客户端与服务端配对。** | 还要处理旧客户端的图形、输入和 TCP，部署或迁移登录与游戏服务，并实测资源交付和手机兼容。 |

估算按一名熟悉小站的开发者、样本可取得且能复用一部分逻辑给出。素材提取、图集和碰撞校准、首领与掉落平衡、手机操作是主要变数。本机存档可沿用浏览器存储。原型达到首访目标，并在手机完成首战、补刷和刷新续玩后，再决定公开试玩。

## 小站单机试玩实现

- 从合集进入 `/mir2/` 后点「开始游戏」。地图中的传送员可引导前往西荒原。野外打倒三只怪，再回比奇补给并前往兽人古墓。怪物掉落先落到地图上，点过去拾取。在背包中装备，或打开商店后出售。古墓第一次击倒骷髅精灵奖励 150 金币，回城后可重新挑战。[站内入口](../src/pages/mir2/index.astro)
- 本版基于之前实测的 `mir2-web-game`。将图集、地图及游戏脚本移出单文件 HTML，按静态资源发布。比奇使用候选地图，古墓使用候选的单机秘境，战斗音效由浏览器合成。上游 MIT 声明随构建提供，游戏美术版权归原权利方。[固定来源](https://github.com/ytc9527/mir2-web-game/tree/fb80ae15e8b6f4cc072974792f842d255246c7e5) · [代码许可](../public/games/mir2/LICENSE)
- 两档使用独立 IndexedDB 存档。保留地图与位置、任务、背包、怪物与已生成掉落。建档套用初始等级和技能值，读档恢复该角色已保存的数值。写入时校验存档修订号，防止另一标签页的旧进度覆盖新进度。[两档参数](../public/games/mir2/rules.mjs) · [存档实现](../public/games/mir2/saves.mjs)

复测先运行 `pnpm build`，再运行 `pnpm test:browser tests/browser/mir2.spec.ts tests/browser/frame-games.spec.ts`。改用 `SITE_BASE=/funny-coll` 重新构建并执行同一命令，可验证 Pages 子路径。预览由 Playwright 管理。掉落数值边界由 `pnpm test` 核对。[测试用例](../tests/browser/mir2.spec.ts)

根路径和 Pages 子路径各通过 6 项 Chromium 检查。普通版实走三只野怪、拾取装备、买药、击败骷髅精灵和刷新读回。390×844 触屏模拟验证超级版从 40 级开始，两项技能为 5 级，首战进度和技能等级刷新后读回。本轮的手机验证使用 Chromium 模拟。静态游戏目录约 11.17 MB，最大单文件为约 1.61 MB 的 WebP 图集。
