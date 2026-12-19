# 《泡泡堂》能否接入小站

2026-12-19 · 技术与资源核查。目标是浏览器里能玩到国服体验，另列同类玩法可行性。授权由用户处理。

**建议先争取国服可试玩的 Web 或云游戏测试入口，当前暂缓正式接入。** 公开发行渠道只核实到 Windows 版。第三方有能打完的练习局，但版本、玩法和资源都有差距。现阶段最有价值的验证是两台设备能否从浏览器进入同一个国服房间，完成组队对战并再开一局。

| 路线 | 需要什么 | 工程投入与判断 |
| --- | --- | --- |
| 官方网页客户端或合作播放器 | 可访问的测试地址、域名与登录配置、配套服务 | 首选。若由对方托管，主要工作是接播放器、输入和会话。公开渠道未找到可测入口 |
| 原版 Windows 云串流 | 可远程运行的国服客户端、近玩家的 Windows 节点、浏览器串流与会话调度 | 可能保留原版体验，持续成本最高。先验一台，再决定是否投入并发容量 |
| 第三方 BnB 独立对战 | 固定版本前后端、资源清单、常驻 Node 服务 | 六人练习能结算。只建议做独立试玩评估，尚无国服账号、数据或匹配互通证据 |
| 独立同屏小游戏 | 单文件网页、站内播放器适配 | 最轻。已通过同屏和模拟触屏测试，玩法差异大，只适合单独命名的休闲项目 |

## 国服公开渠道

- [盛趣产品目录](https://www.shengqugames.com/data/game_other.json?v=20261030_164332)将《泡泡堂》列为 PC 游戏。[国服入口](https://bnb.web.sdo.com/web7/index.html)和[下载中心](https://bnb.web.sdo.com/web7/download_1.html)标注 V339，2026-12-17 更新，747 MB。两条线路都指向 `bnb_setup_1.0.0.339.exe`，基本要求 Windows 7 及以上、DirectX 9.0a、2 GB 可用硬盘。
- 直接请求分发入口，HTTP 200 的正文是拒绝访问的 HTML。用 Chromium 从官网点击电信下载，看到提示即将自动下载的中转页。浏览器禁用了文件下载，未取得或运行安装包，747 MB 是标称值。未验证登录和区服。
- 这些页面返回 `X-Frame-Options: SAMEORIGIN`，按[浏览器规则](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options)无法跨域嵌进小站。即使能打开下载页，浏览器也没有获得游戏运行时。
- [国服 6 月公告](https://bnb.web.sdo.com/web7/news_detail.html?id=389391)及[正文](https://news-my.web.sdo.com/UniInterface/news/newscontent.asp?Type=json&pageIndex=0&Article=389391&ApplicationCode=28)说明韩国业务调整不影响大陆，提及新平台筹备，但未指明 Web 或云游戏。[12 月维护公告](https://bnb.web.sdo.com/web7/news_detail.html?id=396738)与更新页说明国服近期仍在运营。
- 核查官网和六栏目新闻索引时，[云游戏](https://news-my.web.sdo.com/UniInterface/news/newslist.asp?Type=json&pageIndex=0&CategoryCode=2930%2C2931%2C2932%2C2933%2C2934%2C2935&pageSize=20&keyword=%E4%BA%91%E6%B8%B8%E6%88%8F)、[网页版](https://news-my.web.sdo.com/UniInterface/news/newslist.asp?Type=json&pageIndex=0&CategoryCode=2930%2C2931%2C2932%2C2933%2C2934%2C2935&pageSize=20&keyword=%E7%BD%91%E9%A1%B5%E7%89%88)、H5 均为 0 条。索引也搜不到上述正文里的“新平台”，结论限于所查公开入口，仍可能有合作渠道。

## 原版方案需要的资源

先向[盛趣市场渠道部](https://www.shengqugames.com/contact)确认能提供哪类测试环境。下面是技术交付清单，本轮未对外联系。

1. **有官方 Web 或云入口。** 需要测试 URL 或带版本号的发布包、适用区服、两个隔离测试身份、域名白名单、登录跳转与退出回调、加载失败和会话回收接口、键盘和触屏支持说明。身份验证交给官方。若对方托管前端，约定来源域和消息格式。若需小站签发会话，另设服务端，凭据不进入 Pages。
2. **只提供 PC 客户端。** 需要可复验的安装包、签名或摘要、更新器、配套区服和原生对局参照。经运营方确认支持托管环境后，先在一台 Windows 实例验证登录、更新、图形驱动、输入、声音及退出清理，再试一次浏览器串流。若客户端无法正常运行或无法隔离账号，停止这条路线。
3. **只提供图片、音乐或地图。** 仍缺浏览器运行时、对应版本的对局服务和资源索引。无需先为小站做大厅或搬运大包。当前也没有证据表明现成的国服 EXE 可直接编译成网页。

[Amazon GameLift Streams 文档](https://docs.aws.amazon.com/gameliftstreams/latest/developerguide/what-is-service.html)可作为 Windows 串流到浏览器的架构参考。未证实该产品能运行本游戏或适合国服网络。成本按占用的实例小时、预热容量、流量和服务费用测算。例如假设视频平均 6 Mbps，每玩家小时约 2.7 GB 下行，100 路同时在线约需 600 Mbps 视频出口，未含协议开销。这是容量示例，实际码率、输入到画面的延迟和单机可承载会话数均需测量。

## 第三方联机候选实测

[tpoisonooo/BnB](https://github.com/tpoisonooo/BnB/tree/5c108e8ad3ea07684d4666f60e6eec6c2f3e569e) 是所查项目里最值得进一步试验的联机候选。它有独立的大厅和对战服务，没有验证与国服互通。

### 公开试玩站

在桌面 Chromium 无痕上下文打开[作者试玩页](https://h3aajdlti6teq.kimi.site/)。首次页面加载后立即登录，15 秒未出现练习入口。第二次先等 WebSocket 握手 101 再输入临时昵称，进入大厅并点练习。页面显示 3:00 和存活 6/6。服务端快照确认坐标变化、本人放泡、被困、淘汰。约 87 秒看到机器人获胜，约 90 秒自动回房，累计收到 2,553 个状态快照，未观察到页面异常、请求失败或 HTTP 4xx/5xx。

**回房显示“未知地图”。** 该次欢迎消息没有 `maps` 字段，[线上脚本](https://h3aajdlti6teq.kimi.site/main.js)在无地图目录时会显示此文案。首次登录异常也与脚本仅在连接已打开时发送相符，未确认唯一原因。画面能进、网络无报错，仍然有可见缺陷。

之后两次独立复测都看到相同问题。三次完成的都是匿名练习，玩家原地被淘汰后等机器人决出胜负。没有验证两个真人跨网同房、组队、房内重开或移动端操作。首次完成的练习里，浏览器记录到 82 条图片请求、8 条音频请求，响应体解压后分别合计 27,886,791 和 1,086,867 字节。这一局没有覆盖全部资源。

### 固定版本与资源

- [固定提交的文件树](https://api.github.com/repos/tpoisonooo/BnB/git/trees/5c108e8ad3ea07684d4666f60e6eec6c2f3e569e?recursive=1)未截断。按普通文件统计，`client/` 共 169 个文件、31,536,640 字节，其中 `assets/` 共 162 个、31,364,728 字节（82 PNG、66 GIF、1 SVG、8 WAV、5 MP3）。最大单文件 2,437,595 字节。以上是 Git 目录大小，不代表首局下载量或逐帧完整性。[Release 列表](https://api.github.com/repos/tpoisonooo/BnB/releases)本次为空。
- [仓库入口](https://github.com/tpoisonooo/BnB/blob/5c108e8ad3ea07684d4666f60e6eec6c2f3e569e/client/index.html)与[主脚本](https://github.com/tpoisonooo/BnB/blob/5c108e8ad3ea07684d4666f60e6eec6c2f3e569e/client/main.js)分别为 16,501 和 31,460 字节，试玩站返回 16,984 和 32,846 字节，两者各自哈希都不同。仓库固定海盗 14，线上有切图控件。不能用线上结果给仓库版本验收。
- [角色定义](https://github.com/tpoisonooo/BnB/blob/5c108e8ad3ea07684d4666f60e6eec6c2f3e569e/client/characters.js)只开放宝宝、小海盗。[规则](https://github.com/tpoisonooo/BnB/blob/5c108e8ad3ea07684d4666f60e6eec6c2f3e569e/server/game.js)有针自救，但自由玩家碰到被困者即淘汰对方，按最后幸存者结算，不能把它算作组队救援。[房间逻辑](https://github.com/tpoisonooo/BnB/blob/5c108e8ad3ea07684d4666f60e6eec6c2f3e569e/server/lobby.js)最多六人，对局中断线按死亡处理。
- [Node 服务](https://github.com/tpoisonooo/BnB/blob/5c108e8ad3ea07684d4666f60e6eec6c2f3e569e/server/index.js)兼管静态文件和 WebSocket，连练习也要建房。前端直接使用当前域名的根路径连接，并引用 `/style.css` 和 `/main.js`。只拷到小站子目录会找错路径且没有对局服务。

## 静态候选与其他项目

**[LJYIC/bubble-party](https://github.com/LJYIC/bubble-party/tree/9894ca27ca96333181e4a7774f06f28fe54cda66) 可以作为同屏玩法参照。** [公开试玩](https://ljyic.github.io/bubble-party/)与固定提交的 HTML 都是 114,297 字节，Git blob 同为 `459bf0e5db07a8ed9a83459583e0ec8a678f924b`。桌面 Chromium 在线载入后切断网络，按 2 进入双人同屏，让一方原地放泡。连续三局看到对手胜出，第三局发奖杯，回车后看到新一场开局。过程用 Canvas 文字和键盘输入验证。未测断网首次打开或重新加载。按[项目说明](https://github.com/LJYIC/bubble-party/blob/9894ca27ca96333181e4a7774f06f28fe54cda66/README.md)，爆炸直接淘汰，缺国服式困泡救援和联网大厅，适合作为独立休闲游戏评估。

| 项目 | 已核查内容 | 取舍 |
| --- | --- | --- |
| [Bubble Arena](https://github.com/xmhuangzhijun-hue/bubble-arena/tree/56de8c646c8087bc844c58f01432aacbbd36bc8d) | [演示页](https://huangzhijun.online/play/bubble-arena/)实测加载 832×616 画布。作者说明参考的是《Q版泡泡堂》，同机、好友局和触控采用 Phaser 与 PeerJS | 远程局依赖[信令服务](https://peerjs.com/client/getting-started)和房主连接。未测跨网对战，不能作为国服候选 |
| [SineYuan/BnBonline](https://github.com/SineYuan/BnBonline/tree/965939b428c9b31678ab62a5b69d453c412d4af5) | Go 或 Rust 服务，README 明列延迟造成不同步 | 未实跑。对竞技玩法风险高，先排除 |
| [visolleon/bnb](https://github.com/visolleon/bnb/tree/7070051995a5feab0ca83eabc708cdecda1e0e74) | [演示页](https://visolleon.github.io/bnb/)出现 800×600 画布并报自动播放受限 | 只验到加载，未证实整局 |
| [dxxia/Bubble](https://github.com/dxxia/Bubble/tree/8710a36772fe50846d1f3fb1969d659f89628ef7)、[caidie1978/ppth5](https://github.com/caidie1978/ppth5/tree/13840e0978071517065c901ac63d698b32ea3e10) | 前者按说明只做了多人移动，后者需另装 MatchVS SDK | 仅查代码树和说明，均缺现成完整对局证据 |

## 复测方法与结论

[独立复测脚本](../scripts/verify-crazy-arcade.spec.ts)仅手动运行，会访问两个作者的公开页面并在 BnB 用随机昵称进入一次练习。未加入小站发布 CI。在项目根目录安装好项目依赖和 Playwright Chromium 后运行以下命令。

```sh
pnpm exec playwright test --config scripts verify-crazy-arcade.spec.ts --workers=2 --fully-parallel
```

本次 3 个流程均通过，耗时 46.8 秒。联机用例核对了本人水泡、被困、淘汰、结算和回房，单独告警“未知地图”。静态用例覆盖断网同屏三局重开，以及 844×390 模拟触屏从单人菜单进入、点按放泡、看到败局。未验真机。重测时应先比较脚本输出的文件大小和 SHA-256，网页更新后重新判定。

| 文件 | 本次网页响应 SHA-256 |
| --- | --- |
| BnB 首页 | `61c7429e53cabd822b34ed5690402a2260de392a2d637f8c9c873d77f78847a7` |
| BnB 主脚本 | `c39b4939f8477b7fb3c3b12a7a63ae17cea9c49016a68a8bd9e277ef1eecd1de` |
| 深海大乱斗 HTML | `b2a1c6d9c6db783b77016826fe1744ed63476f9b43686ccabd93bf4d22287856` |

## 《传奇》留下的验收问题

上次高级版候选通过了 32 项前端回归，浏览器却因图库下载失败卡在登录。换包后可以首战，仍缺技能图标、部分按钮帧，还用过临时命中区域和固定出生点。本站保留了轻量版。详见[交接复盘](../handoff.md#最新检查点)和[已接入版本](legend-of-mir2.md)。本轮分别记录源码、资源、实际对局和与国服的一致性，每一项都要有自己的证据。

建议按以下顺序决定是否继续投入。

1. **先固定交付版本。** 同一批前端、服务端、资源清单及摘要贯穿开发、验收和正式发布。托管版至少记录服务版本和测试区服。全新环境冷启动，记下失败请求、HTML 假成功、资源解码失败、缺帧与回退。拿不到匹配版本就停在调研阶段。
2. **核对一张地图、一整局。** 用同版本的原生对局作参照，逐项看大厅按钮、房间地图名和缩略图、角色方向与碰撞、放泡、连锁、水柱遮挡、箱子、掉落图标、困泡、针自救、队友救援、对手淘汰、音效、胜负和再开。缺图、占位图或替代帧要单列。通过一张图后再扩地图和角色清单。
3. **验证多人一致性。** 两个独立客户端从不同网络同房，核对双方的位置、箱子、道具归属、伤亡、分数和胜负，测断线与重连。组队救援需安排队友和对手。若承诺[国服首页](https://bnb.web.sdo.com/web7/home.html)宣传的一机双人，还要测同时移动、放泡与键盘冲突。
4. **最后验证上线环境。** 冷缓存复测两条部署路径、触屏双指、失焦松键、真实手机和第二局。记录首局传输、耗时、内存及延迟。关键玩法缺失、版本不可复现、回房地图错误都应阻止以国服体验发布。

## 小站的接入条件

- [Astro 配置](../astro.config.mjs)输出静态目录，[Pages 工作流](../.github/workflows/pages.yml)验证 `/` 和 `/funny-coll`。本地人机或同屏对战可以全在浏览器运行。需要常驻大厅、房间或对局服务的方案要另配运行环境。
- 小站构建会拒绝 `dist/games/` 下超过 50,000,000 字节的单文件。这是本站检查，未限制整款游戏合计为 50 MB。[CDN 配置](../src/game/cdn-config.ts)和[加载器](../src/game/cdn-archive.ts)支持按大小和 SHA-256 校验归档，不能把 Windows 安装包转换成网页。
- [现有播放器](../src/components/FrameGamePlayer.astro)用站内相对路径、沙箱 iframe 和同源消息，需收到 `game-frame` 的 `ready` 才移开启动层。跨域服务还需对方允许嵌入、约定消息接口并验证登录和输入。单看入口返回 HTTP 200 无法判定兼容。
